import { json } from '@sveltejs/kit';
import { createWorkerTask, deleteWorkerTask } from '$lib/server/dal/workerTasks';
import type { RequestHandler } from './$types';
import type { Session } from '@supabase/supabase-js';

const parseNumber = (value: FormDataEntryValue | null) => {
	if (value === null || value === undefined || value === '') return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

const parseDeadline = (value: FormDataEntryValue | null) => {
	if (!value) return null;
	const deadline = new Date(value.toString());
	return Number.isNaN(deadline.getTime()) ? null : deadline.toISOString();
};

const syncProfileRole = async (locals: App.Locals, session: Session) => {
	const { data: profile, error: profileError } = await locals.supabase
		.from('profiles')
		.select('id, role')
		.eq('id', session.user.id)
		.maybeSingle();

	if (profileError && profileError.code !== 'PGRST116') {
		throw new Error(profileError.message);
	}

	if (!profile) {
		const { error: insertError } = await locals.supabase.from('profiles').insert({
			id: session.user.id,
			full_name: session.user.user_metadata?.full_name ?? session.user.email ?? 'Admin User',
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
			.eq('id', session.user.id);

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
		await syncProfileRole(locals, session);
	} catch (error) {
		return json(
			{ error: 'Unable to synchronize admin profile.', details: (error as Error).message },
			{ status: 500 }
		);
	}

	const formData = await request.formData();
	const title = (formData.get('task_title') ?? '').toString().trim();
	const description = (formData.get('task_description') ?? '').toString().trim() || null;
	const assigned_to = (formData.get('assigned_to') ?? '').toString().trim() || null;
	const rewardValue = parseNumber(formData.get('reward_amount'));
	const deadline = parseDeadline(formData.get('deadline'));
	const status = (formData.get('status') ?? 'pending').toString().trim() || 'pending';

	if (!title) {
		return json({ error: 'Task title is required.' }, { status: 400 });
	}

	if (formData.get('deadline') && !deadline) {
		return json({ error: 'Deadline must be a valid date.' }, { status: 400 });
	}

	try {
		await createWorkerTask(
			{
				title,
				description,
				assigned_to: assigned_to || null,
				reward_amount: rewardValue ?? 0,
				deadline,
				status
			},
			session.access_token
		);

		return json({ success: true });
	} catch (error) {
		return json(
			{ error: 'Unable to create worker task.', details: (error as Error).message },
			{ status: 500 }
		);
	}
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	if (locals.role !== 'admin') {
		return json({ error: 'Unauthorized' }, { status: 403 });
	}

	const session = (await locals.getSession?.()) ?? null;

	if (!session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		await syncProfileRole(locals, session);
	} catch (error) {
		return json(
			{ error: 'Unable to synchronize admin profile.', details: (error as Error).message },
			{ status: 500 }
		);
	}

	const payload = await request.json().catch(() => ({}));
	const taskId = (payload?.task_id ?? payload?.id ?? '').toString().trim();

	if (!taskId) {
		return json({ error: 'Task ID is required.' }, { status: 400 });
	}

	try {
		await deleteWorkerTask(taskId, session.access_token);
		return json({ success: true });
	} catch (error) {
		return json(
			{ error: 'Unable to delete worker task.', details: (error as Error).message },
			{ status: 500 }
		);
	}
};
