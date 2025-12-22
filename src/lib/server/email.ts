import nodemailer from 'nodemailer';
import { env } from '$env/dynamic/private';

const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(env.SMTP_PORT || '587'),
    secure: env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
    }
});

export const sendAdminNotification = async (jobTitle: string, userEmail: string, userName: string, resumeUrl: string) => {
    if (!env.SMTP_USER || !env.SMTP_PASS) {
        console.warn('SMTP credentials missing. Email not sent.');
        return;
    }

    const mailOptions = {
        from: `"SolidusGrid System" <${env.SMTP_USER}>`,
        to: 'octavianc92@gmail.com',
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
