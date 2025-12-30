import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sendApplicationStatusEmail } from '$lib/server/email';

const VALID_STATUSES = new Set([
	'new',
	'reviewed',
	'interview_scheduled',
	'accepted',
	'declined',
	'rejected'
]);

const formatMeetingDate = (value?: string | null) => {
	if (!value) return null;
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return null;
	return date.toLocaleString();
};

const buildFirstDayMeetingSummary = (
	interviewAt?: string | null,
	interviewMode?: string | null,
	interviewer?: string | null
) => {
	const formatted = formatMeetingDate(interviewAt);
	if (!formatted && !interviewMode && !interviewer) {
		return null;
	}

	const details: string[] = [];
	if (formatted) {
		details.push(`When: ${formatted}`);
	}
	if (interviewMode) {
		details.push(`Where: ${interviewMode}`);
	}
	if (interviewer) {
		details.push(`Host: ${interviewer}`);
	}

	return `Your first day meeting details — ${details.join(' · ')}.`;
};

const syncProfileRole = async (locals: App.Locals, userId: string) => {
	const { data: profile, error } = await locals.supabase
		.from('profiles')
		.select('id, role')
		.eq('id', userId)
		.maybeSingle();

	if (error && error.code !== 'PGRST116') {
		throw new Error(error.message);
	}

	if (!profile) {
		const { error: insertError } = await locals.supabase.from('profiles').insert({
			id: userId,
			full_name: locals.user?.user_metadata?.full_name ?? locals.user?.email ?? 'Admin User',
			role: 'admin',
			status: 'verified'
		});

		if (insertError) {
			throw new Error(insertError.message);
		}

		return;
	}

	if (profile.role !== 'admin') {
		const { error: updateError } = await locals.supabase
			.from('profiles')
			.update({ role: 'admin' })
			.eq('id', userId);

		if (updateError) {
			throw new Error(updateError.message);
		}
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	if (locals.role !== 'admin') {
		return json({ error: 'Unauthorized' }, { status: 403 });
	}

	const session = (await locals.getSession?.()) ?? null;
	if (!session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await syncProfileRole(locals, session.user.id);
	} catch (error) {
		return json(
			{ error: 'Unable to synchronize admin profile.', details: (error as Error).message },
			{ status: 500 }
		);
	}

	const payload = await request.json().catch(() => ({}));

	const applicationId = (payload?.applicationId ?? payload?.id ?? '').toString();
	if (!applicationId) {
		return json({ error: 'Application ID is required.' }, { status: 400 });
	}

	const nextStatus = payload?.status ? payload.status.toString().trim() : undefined;
	if (nextStatus && !VALID_STATUSES.has(nextStatus)) {
		return json({ error: 'Invalid status value.' }, { status: 400 });
	}

	const interviewAt = payload?.interviewAt ?? payload?.interview_at ?? null;
	const interviewMode = payload?.interviewMode ?? payload?.interview_mode ?? null;
	const interviewer = payload?.interviewer ?? null;
	const notes = payload?.adminNotes ?? payload?.admin_notes ?? payload?.notes ?? null;
	const decisionNotes = payload?.decisionNotes ?? payload?.decision_notes ?? null;
	const sendEmail = Boolean(payload?.sendEmail ?? payload?.send_email);

	const { data: existing, error: fetchError } = await locals.supabase
		.from('job_applications')
		.select('*')
		.eq('id', applicationId)
		.maybeSingle();

	if (fetchError) {
		return json({ error: fetchError.message }, { status: 500 });
	}

	if (!existing) {
		return json({ error: 'Application not found.' }, { status: 404 });
	}

	const updates: Record<string, unknown> = {
		status_updated_at: new Date().toISOString()
	};

	if (nextStatus) {
		updates.status = nextStatus;
	}

	if (payload?.interviewMode !== undefined || payload?.interview_mode !== undefined) {
		updates.interview_mode = interviewMode;
	}

	if (payload?.interviewAt !== undefined || payload?.interview_at !== undefined) {
		updates.interview_scheduled_at = interviewAt;
	}

	if (payload?.interviewer !== undefined) {
		updates.interviewer = interviewer;
	}

	if (
		payload?.adminNotes !== undefined ||
		payload?.admin_notes !== undefined ||
		payload?.notes !== undefined
	) {
		updates.admin_notes = notes;
	}

	if (payload?.decisionNotes !== undefined || payload?.decision_notes !== undefined) {
		updates.decision_notes = decisionNotes;
	}

	const { data: updated, error: updateError } = await locals.supabase
		.from('job_applications')
		.update(updates)
		.eq('id', applicationId)
		.select(
			'id, full_name, email, job_title, resume_url, status, created_at, status_updated_at, interview_scheduled_at, interview_mode, interviewer, admin_notes, decision_notes'
		)
		.single();

	if (updateError) {
		return json({ error: updateError.message }, { status: 500 });
	}

	// Best-effort role assignment if accepted
	if (updates.status === 'accepted') {
		const jobTitle = (existing.job_title || '').toLowerCase();
		let derivedRole = 'worker'; // Default base role

		if (jobTitle.includes('verification')) derivedRole = 'verification';
		else if (jobTitle.includes('data entry')) derivedRole = 'data_entry';
		else if (jobTitle.includes('compliance')) derivedRole = 'compliance';

		// Attempt to update profile if exists by email (assuming profile has email column)
		// or if we can somehow match them. 
		// Note: This relies on profiles having an email column or a way to lookup.
		// We suppress errors here to avoids blocking the main flow.
		try {
			await locals.supabase
				.from('profiles')
				.update({ role: derivedRole })
				.eq('email', existing.email); // This might be 'id' in some schemas, but email is the only link we have
		} catch (e) {
			console.warn('Could not auto-assign role to profile:', e);
		}
	}

	if (sendEmail) {
		const finalStatus = (updates.status as string) ?? existing.status;
		const finalInterviewAt =
			(updates.interview_scheduled_at as string | null) ?? existing.interview_scheduled_at;
		const finalInterviewMode = (updates.interview_mode as string | null) ?? existing.interview_mode;
		const finalInterviewer = (updates.interviewer as string | null) ?? existing.interviewer;
		const existingDecisionNotes =
			(updates.decision_notes as string | null) ?? existing.decision_notes ?? null;

		try {
			await sendApplicationStatusEmail({
				applicantName: existing.full_name,
				applicantEmail: existing.email,
				jobTitle: existing.job_title,
				status: finalStatus,
				interviewAt: finalInterviewAt,
				interviewMode: finalInterviewMode,
				interviewer: finalInterviewer,
				notes:
					(decisionNotes ?? existingDecisionNotes) ||
					(notes as string | null) ||
					(finalStatus === 'reviewed' ? 'Your application has been reviewed.' : null)
			});
		} catch (error) {
			console.error('Failed to send application status email:', error);
		}
	}

	return json({ success: true, application: updated });
};
