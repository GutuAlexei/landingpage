import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sendConsultationNotification } from '$lib/server/email';
import { createConsultationRequest } from '$lib/server/dal/consultations';

export const POST: RequestHandler = async ({ request }) => {
	const { name, email, company, project_scope, timeslots } = await request.json().catch(() => ({}));

	if (!name || !email) {
		return json({ error: 'Name and email are required.' }, { status: 400 });
	}

	if (!Array.isArray(timeslots) || timeslots.length === 0) {
		return json({ error: 'Please select at least one preferred timeslot.' }, { status: 400 });
	}

	const preferredTimes = timeslots.join(' | ');

	try {
		await createConsultationRequest({
			contact_name: name,
			contact_email: email,
			company_name: company,
			project_scope: project_scope,
			preferred_times: preferredTimes
		});
	} catch (error) {
		console.error('Consultation insert failed', error);
		return json({ success: false, error: 'Unable to save consultation request.' }, { status: 200 });
	}

	try {
		await sendConsultationNotification({
			name,
			email,
			company,
			scope: project_scope,
			preferredTimes
		});
	} catch (err) {
		console.error('Consultation notification failed', err);
		return json(
			{
				success: false,
				error: 'We saved your request but could not send a confirmation email. Please try again.'
			},
			{ status: 200 }
		);
	}

	return json({ success: true });
};
