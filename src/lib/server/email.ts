import nodemailer from 'nodemailer';
import { env } from '$env/dynamic/private';

const smtpPassword = env.SMTP_NO_REPLY_PASS || env.SMTP_PASS;
const notificationRecipient = env.SMTP_NOTIFICATION_TO || env.SMTP_USER || 'operations@solidusgrid.com';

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
        console.warn('SMTP credentials missing. Email not sent. Check SMTP_USER and SMTP_NO_REPLY_PASS (or SMTP_PASS).');
        return false;
    }
    return true;
}

export const sendAdminNotification = async (jobTitle: string, userEmail: string, userName: string, resumeUrl: string) => {
    if (!ensureMailCredentials()) return;

    const mailOptions = {
        from: `"SolidusGrid System" <${env.SMTP_USER}>`,
        to: notificationRecipient,
        subject: `[New Application] ${jobTitle} - ${userName}`,
        html: `
            <h2>New Job Application Received</h2>
            <p><strong>Job Role:</strong> ${jobTitle}</p>
            <p><strong>Candidate:</strong> ${userName} (${userEmail})</p>
            <p><strong>Resume URL:</strong> <a href="${resumeUrl}">${resumeUrl}</a></p>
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
    if (!ensureMailCredentials()) return;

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
