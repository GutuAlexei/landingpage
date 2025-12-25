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
