import { json } from '@sveltejs/kit';
import { createWorkerTask, deleteWorkerTask, type TaskMaterial } from '$lib/server/dal/workerTasks';
import type { RequestHandler } from './$types';
import type { Session } from '@supabase/supabase-js';

const TASK_MATERIALS_BUCKET = 'task-materials';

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

const sanitizeFileName = (value: string) => {
	return value
		.normalize('NFKD')
		.replace(/[^a-zA-Z0-9.\-_]+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '')
		.toLowerCase()
		.slice(0, 80) || 'task-file';
};

const createStorageKey = (fileName: string) => {
	const random = Math.random().toString(36).slice(2, 10);
	const timestamp = Date.now();
	return `${timestamp}-${random}-${sanitizeFileName(fileName)}`;
};

const uploadTaskMaterials = async (files: File[], supabase: App.Locals['supabase']) => {
	if (files.length === 0) return [];

	const uploaded: TaskMaterial[] = [];
	const pathsToCleanup: string[] = [];

	for (const file of files) {
		const storageKey = createStorageKey(file.name);
		const { data, error } = await supabase.storage
			.from(TASK_MATERIALS_BUCKET)
			.upload(storageKey, file, {
				cacheControl: '3600',
				contentType: file.type || 'application/octet-stream',
				upsert: false
			});

		if (error || !data) {
			if (pathsToCleanup.length > 0) {
				await supabase.storage.from(TASK_MATERIALS_BUCKET).remove(pathsToCleanup);
			}
			throw new Error(error?.message ?? 'Unable to upload task file.');
		}

		pathsToCleanup.push(data.path);
		uploaded.push({
			name: file.name,
			path: data.path,
			size: file.size,
			type: file.type || 'application/octet-stream',
			uploaded_at: new Date().toISOString()
		});
	}

	return uploaded;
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
	const task_type = (formData.get('task_type') ?? '').toString().trim() || null;
	const files = formData
		.getAll('task_files')
		.filter((value): value is File => value instanceof File && value.size > 0);

	if (!title) {
		return json({ error: 'Task title is required.' }, { status: 400 });
	}

	if (formData.get('deadline') && !deadline) {
		return json({ error: 'Deadline must be a valid date.' }, { status: 400 });
	}

	let materials: TaskMaterial[] = [];

	if (files.length > 0) {
		try {
			materials = await uploadTaskMaterials(files, locals.supabase);
		} catch (error) {
			return json(
				{ error: 'Unable to upload task materials.', details: (error as Error).message },
				{ status: 500 }
			);
		}
	}

	try {
		await createWorkerTask(
			{
				title,
				description,
				assigned_to: assigned_to || null,
				reward_amount: rewardValue ?? 0,
				deadline,
				status,
				task_type,
				materials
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

export const PATCH: RequestHandler = async ({ request, locals }) => {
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
	const taskId = (payload?.task_id ?? '').toString().trim();
	const status = (payload?.status ?? '').toString().trim();
	const reviewComment = (payload?.comment ?? '').toString().trim();

	if (!taskId || !status) {
		return json({ error: 'Task ID and status are required.' }, { status: 400 });
	}

	if (!['accepted', 'denied', 'in_progress'].includes(status)) {
		return json({ error: 'Unsupported status update.' }, { status: 400 });
	}

	if (status === 'denied' && !reviewComment) {
		return json({ error: 'Please provide a review comment when requesting changes.' }, { status: 400 });
	}

	try {
		const updates: Record<string, unknown> = { status };
		if (status === 'denied') {
			updates.review_comment = reviewComment;
		} else if (status === 'in_progress') {
			updates.review_comment = null;
		}

		const { data, error: updateError } = await locals.supabase
			.from('worker_tasks')
			.update(updates)
			.eq('id', taskId)
			.select('id, status')
			.single();

		if (updateError) {
			throw updateError;
		}

		return json({ success: true, task: data });
	} catch (error) {
		return json(
			{ error: 'Unable to update worker task.', details: (error as Error).message },
			{ status: 500 }
		);
	}
};
