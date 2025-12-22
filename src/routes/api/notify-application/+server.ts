import { json } from '@sveltejs/kit';
import { sendAdminNotification } from '$lib/server/email';

export async function POST({ request }) {
    try {
        const { jobTitle, userEmail, userName, resumeUrl } = await request.json();

        if (!jobTitle || !userEmail || !userName) {
            return json({ error: 'Missing required fields' }, { status: 400 });
        }

        await sendAdminNotification(jobTitle, userEmail, userName, resumeUrl);

        return json({ success: true });
    } catch (error) {
        console.error('Notification failed:', error);
        return json({ error: 'Failed to send notification' }, { status: 500 });
    }
}
