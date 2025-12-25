import nodemailer from 'nodemailer';
import { env } from '$env/dynamic/private';

const smtpPassword = env.SMTP_NO_REPLY_PASS;
const notificationRecipient = env.SMTP_NOTIFICATION_TO || env.SMTP_USER || 'operations@solidusgrid.com';
const SITE_FALLBACK = 'http://localhost:5173';

const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(env.SMTP_PORT || '587'),
    secure: env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: env.SMTP_USER,
        pass: smtpPassword
    }
});

function ensureMailCredentials() {
    if (!env.SMTP_USER || !smtpPassword) {
        const error = new Error('SMTP credentials missing. Check SMTP_USER and SMTP_NO_REPLY_PASS.');
        console.warn(error.message);
        throw error;
    }
}

function buildResumeLink(resumePath: string | null | undefined) {
    if (!resumePath) return '';
    if (/^https?:\/\//i.test(resumePath)) {
        return resumePath;
    }

    const baseUrl = (env.PUBLIC_SITE_URL || env.PUBLIC_ADMIN_URL || SITE_FALLBACK).replace(/\/$/, '');
    let cleanedPath = resumePath.replace(/^\/+/, '');
    cleanedPath = cleanedPath.replace(/^portal\/resume\//, '');
    const encoded = encodeURIComponent(cleanedPath);
    return `${baseUrl}/portal/resume/${encoded}`;
}

export const sendAdminNotification = async (jobTitle: string, userEmail: string, userName: string, resumeUrl: string) => {
    ensureMailCredentials();

    const resumeLink = buildResumeLink(resumeUrl);
    const resumeMarkup = resumeLink
        ? `<p><strong>Resume URL:</strong> <a href="${resumeLink}">${resumeLink}</a></p>`
        : '<p><strong>Resume URL:</strong> Not available</p>';

    const mailOptions = {
        from: `"SolidusGrid System" <${env.SMTP_USER}>`,
        to: notificationRecipient,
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
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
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

function buildStatusMessage(payload: ApplicationStatusPayload) {
    const status = payload.status;
    if (status === 'interview_scheduled') {
        const when = payload.interviewAt ? new Date(payload.interviewAt).toLocaleString() : 'TBD';
        const mode = payload.interviewMode ? ` via ${payload.interviewMode}` : '';
        return `
            <p>We'd like to invite you to an interview for <strong>${payload.jobTitle}</strong>.</p>
            <p><strong>Scheduled:</strong> ${when}${mode}</p>
            ${payload.interviewer ? `<p><strong>Interviewer:</strong> ${payload.interviewer}</p>` : ''}
            ${payload.notes ? `<p>${payload.notes}</p>` : ''}
        `;
    }

    if (status === 'accepted') {
        return `
            <p>Congratulations! We'd like to move forward with you for <strong>${payload.jobTitle}</strong>.</p>
            ${payload.notes ? `<p>${payload.notes}</p>` : ''}
        `;
    }

    if (status === 'declined' || status === 'rejected') {
        return `
            <p>Thank you for applying to <strong>${payload.jobTitle}</strong>. We appreciate your interest.</p>
            ${
                payload.notes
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
    ensureMailCredentials();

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
              ? 'Offer Update'
              : payload.status === 'rejected' || payload.status === 'declined'
                ? 'Application Decision'
                : 'Application Update';

    const mailOptions = {
        from: `"SolidusGrid Recruiting" <${env.SMTP_USER}>`,
        to: payload.applicantEmail,
        subject: `[${subjectPrefix}] ${payload.jobTitle}`,
        html
    };

    try {
        const info = await transporter.sendMail(mailOptions);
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
    ensureMailCredentials();

    const mailOptions = {
        from: `"SolidusGrid System" <${env.SMTP_USER}>`,
        to: notificationRecipient,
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
        const info = await transporter.sendMail(mailOptions);
        console.log('Consultation email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending consultation notification:', error);
        throw error;
    }
};
