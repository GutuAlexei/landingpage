import nodemailer from 'nodemailer';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

const SITE_FALLBACK = 'http://localhost:5173';

// Operations transporter
const operationsUser = privateEnv.SMTP_OPERATIONS_USER || 'operations@solidusgrid.com';
const operationsPassword = privateEnv.SMTP_NO_REPLY_PASS;
const operationsNotificationRecipient =
    privateEnv.SMTP_NOTIFICATION_TO_OPERATIONS || 'operations@solidusgrid.com';

const operationsTransporter = nodemailer.createTransport({
    host: privateEnv.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(privateEnv.SMTP_PORT || '587'),
    secure: privateEnv.SMTP_SECURE === 'true',
    auth: {
        user: operationsUser,
        pass: operationsPassword
    }
});

// Careers transporter (for job applications)
const careersUser = privateEnv.SMTP_CAREERS_USER || 'careers@solidusgrid.com';
const careersPassword = privateEnv.SMTP_CAREERS_PASS;
const careersNotificationRecipient =
    privateEnv.SMTP_NOTIFICATION_TO_CAREERS || 'careers@solidusgrid.com';

const careersTransporter = nodemailer.createTransport({
    host: privateEnv.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(privateEnv.SMTP_PORT || '587'),
    secure: privateEnv.SMTP_SECURE === 'true',
    auth: {
        user: careersUser,
        pass: careersPassword
    }
});

function ensureOperationsCredentials() {
    if (!operationsUser || !operationsPassword) {
        const error = new Error('Operations SMTP credentials missing. Check SMTP_OPERATIONS_USER and SMTP_NO_REPLY_PASS.');
        console.warn(error.message);
        throw error;
    }
}

function ensureCareersCredentials() {
    if (!careersUser || !careersPassword) {
        const error = new Error('Careers SMTP credentials missing. Check SMTP_CAREERS_USER and SMTP_CAREERS_PASS.');
        console.warn(error.message);
        throw error;
    }
}

function buildResumeLink(resumePath: string | null | undefined) {
    if (!resumePath) return '';
    if (/^https?:\/\//i.test(resumePath)) {
        return resumePath;
    }

    const baseUrl = (publicEnv.PUBLIC_SITE_URL || publicEnv.PUBLIC_ADMIN_URL || SITE_FALLBACK).replace(
        /\/$/,
        ''
    );
    let cleanedPath = resumePath.replace(/^\/+/, '');
    cleanedPath = cleanedPath.replace(/^portal\/resume\//, '');
    const encoded = encodeURIComponent(cleanedPath);
    return `${baseUrl}/portal/resume/${encoded}`;
}

export const sendAdminNotification = async (jobTitle: string, userEmail: string, userName: string, resumeUrl: string) => {
    ensureCareersCredentials();

    const resumeLink = buildResumeLink(resumeUrl);
    const resumeMarkup = resumeLink
        ? `<p><strong>Resume URL:</strong> <a href="${resumeLink}">${resumeLink}</a></p>`
        : '<p><strong>Resume URL:</strong> Not available</p>';

    const mailOptions = {
        from: `"SolidusGrid Careers" <${careersUser}>`,
        to: careersNotificationRecipient,
        subject: `[New Application] ${jobTitle} - ${userName}`,
        html: `
            <h2>New Job Application Received</h2>
            <p><strong>Job Role:</strong> ${jobTitle}</p>
            <p><strong>Candidate:</strong> ${userName} (${userEmail})</p>
            ${resumeMarkup}
            <hr>
            <p>This application has been recorded in the SolidusGrid database.</p>
        `
    };

    try {
        const info = await careersTransporter.sendMail(mailOptions);
        console.log('Careers notification sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending careers notification:', error);
        throw error;
    }
};

type ApplicationStatusPayload = {
    applicantName: string;
    applicantEmail: string;
    jobTitle: string;
    status: string;
    interviewAt?: string | null;
    interviewMode?: string | null;
    interviewer?: string | null;
    notes?: string | null;
};

function formatSchedule(value?: string | null) {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleString();
}

const hasFirstDayMeetingDetails = (payload: ApplicationStatusPayload) => {
    return Boolean(formatSchedule(payload.interviewAt) || payload.interviewMode || payload.interviewer);
};

function buildStatusMessage(payload: ApplicationStatusPayload) {
    const status = payload.status;
    if (status === 'interview_scheduled') {
        const when = formatSchedule(payload.interviewAt) ?? 'TBD';
        const mode = payload.interviewMode ? ` via ${payload.interviewMode}` : '';
        return `
            <p>We'd like to invite you to an interview for <strong>${payload.jobTitle}</strong>.</p>
            <p><strong>Scheduled:</strong> ${when}${mode}</p>
            ${payload.interviewer ? `<p><strong>Interviewer:</strong> ${payload.interviewer}</p>` : ''}
            ${payload.notes ? `<p>${payload.notes}</p>` : ''}
        `;
    }

    if (status === 'accepted') {
        const when = formatSchedule(payload.interviewAt);
        const hasDetails = Boolean(when || payload.interviewMode || payload.interviewer);

        let content = `<p>Congratulations! We'd like to move forward with you for <strong>${payload.jobTitle}</strong>.</p>`;

        if (hasDetails) {
            content += `<p>Here are your first day meeting details:</p><ul>`;
            if (when) content += `<li><strong>When:</strong> ${when}</li>`;
            if (payload.interviewMode) content += `<li><strong>Where:</strong> ${payload.interviewMode}</li>`;
            if (payload.interviewer) content += `<li><strong>Host:</strong> ${payload.interviewer}</li>`;
            content += `</ul>`;
        } else {
            content += `<p>We will follow up with your first day meeting details shortly.</p>`;
        }

        if (payload.notes) {
            content += `<p>${payload.notes}</p>`;
        }

        return content;
    }

    if (status === 'declined' || status === 'rejected') {
        return `
            <p>Thank you for applying to <strong>${payload.jobTitle}</strong>. We appreciate your interest.</p>
            ${payload.notes
                ? `<p>${payload.notes}</p>`
                : '<p>After careful consideration, we will not be moving forward at this time.</p>'
            }
        `;
    }

    if (status === 'reviewed') {
        return `
            <p>Your application for <strong>${payload.jobTitle}</strong> has been reviewed. We'll keep you updated on next steps.</p>
        `;
    }

    return `
        <p>We have an update regarding your application for <strong>${payload.jobTitle}</strong>.</p>
        ${payload.notes ? `<p>${payload.notes}</p>` : ''}
    `;
}

export const sendApplicationStatusEmail = async (payload: ApplicationStatusPayload) => {
    ensureCareersCredentials();

    const html = `
        <h2>Application Update</h2>
        <p>Hi ${payload.applicantName},</p>
        ${buildStatusMessage(payload)}
        <hr/>
        <p>If you have questions, reply to this email.</p>
    `;

    const subjectPrefix =
        payload.status === 'interview_scheduled'
            ? 'Interview Invitation'
            : payload.status === 'accepted'
                ? hasFirstDayMeetingDetails(payload)
                    ? 'First Day Meeting'
                    : 'Offer Update'
                : payload.status === 'rejected' || payload.status === 'declined'
                    ? 'Application Decision'
                    : 'Application Update';

    const mailOptions = {
        from: `"SolidusGrid Careers" <${careersUser}>`,
        to: payload.applicantEmail,
        subject: `[${subjectPrefix}] ${payload.jobTitle}`,
        html
    };

    try {
        const info = await careersTransporter.sendMail(mailOptions);
        console.log('Application status email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending application status email:', error);
        throw error;
    }
};

type ConsultationPayload = {
    name: string;
    email: string;
    company?: string;
    scope?: string;
    preferredTimes: string;
};

export const sendConsultationNotification = async (payload: ConsultationPayload) => {
    ensureOperationsCredentials();

    const mailOptions = {
        from: `"SolidusGrid Operations" <${operationsUser}>`,
        to: operationsNotificationRecipient,
        subject: `[Consultation Request] ${payload.name}`,
        html: `
            <h2>New Consultation Requested</h2>
            <p><strong>Contact:</strong> ${payload.name} (${payload.email})</p>
            ${payload.company ? `<p><strong>Company:</strong> ${payload.company}</p>` : ''}
            ${payload.scope ? `<p><strong>Project Overview:</strong> ${payload.scope}</p>` : ''}
            <p><strong>Preferred Timeslots:</strong> ${payload.preferredTimes}</p>
            <hr/>
            <p>This request is stored in the SolidusGrid consultation_requests table.</p>
        `
    };

    try {
        const info = await operationsTransporter.sendMail(mailOptions);
        console.log('Consultation email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending consultation notification:', error);
        throw error;
    }
};
