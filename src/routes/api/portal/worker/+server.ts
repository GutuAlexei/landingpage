import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkerTasks } from '$lib/server/dal/worker';

const numericValue = (value: unknown) => {
	if (typeof value === 'number') return value;
	if (typeof value === 'string') {
		const parsed = parseFloat(value);
		return Number.isFinite(parsed) ? parsed : 0;
	}
	return 0;
};

const formatReward = (value: unknown) => numericValue(value).toFixed(2);

const formatDeadline = (value: unknown) => {
	if (!value) return 'No deadline';
	const date = new Date(value as string);
	return Number.isNaN(date.getTime()) ? 'No deadline' : date.toLocaleString();
};

type WorkerAction = 'claim' | 'in_progress' | 'submitted';

type SubmissionFile = {
	name: string;
	path: string;
	size: number;
	type: string;
	uploaded_at: string;
};

const TASK_RESULT_BUCKET = 'task-results';

const workerActionRules: Record<
	WorkerAction,
	{
		allowed: string[];
		requireAssignment: boolean;
		update: (params: { task: { status: string | null; assigned_to: string | null }; userId: string }) => Record<string, unknown>;
	}
> = {
	claim: {
		allowed: ['pending'],
		requireAssignment: false,
		update: ({ userId }) => ({ assigned_to: userId, status: 'in_progress' })
	},
	in_progress: {
		allowed: ['pending', 'in_progress', 'denied'],
		requireAssignment: true,
		update: () => ({ status: 'in_progress' })
	},
	submitted: {
		allowed: ['in_progress', 'submitted'],
		requireAssignment: true,
		update: () => ({ status: 'submitted' })
	}
};

const sanitizeFileName = (value: string) =>
	value
		.normalize('NFKD')
		.replace(/[^a-zA-Z0-9.\-_]+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '')
		.toLowerCase()
		.slice(0, 80) || 'task-file';

const createStorageKey = (fileName: string) => {
	const random = Math.random().toString(36).slice(2, 10);
	const timestamp = Date.now();
	return `${timestamp}-${random}-${sanitizeFileName(fileName)}`;
};

const uploadResultFiles = async (files: File[], supabase: App.Locals['supabase']) => {
	const uploaded: SubmissionFile[] = [];

	for (const file of files) {
		const storageKey = createStorageKey(file.name);
		const { data, error } = await supabase.storage
			.from(TASK_RESULT_BUCKET)
			.upload(storageKey, file, {
				cacheControl: '3600',
				contentType: file.type || 'application/octet-stream',
				upsert: false
			});

		if (error || !data) {
			if (uploaded.length > 0) {
				await supabase.storage.from(TASK_RESULT_BUCKET).remove(uploaded.map((entry) => entry.path));
			}
			throw new Error(error?.message ?? 'Unable to upload task file.');
		}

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

const removeResultFiles = async (paths: string[], supabase: App.Locals['supabase']) => {
	if (paths.length === 0) return;
	await supabase.storage.from(TASK_RESULT_BUCKET).remove(paths);
};

type ParsedActionPayload = {
	taskId: string;
	action: WorkerAction;
	comment?: string;
	files?: File[];
	keptFilesJSON?: string;
};

const parseActionPayload = async (request: Request): Promise<ParsedActionPayload | null> => {
	const contentType = request.headers.get('content-type') ?? '';

	if (contentType.includes('multipart/form-data')) {
		const formData = await request.formData();
		const taskId = (formData.get('task_id') ?? '').toString().trim();
		const action = (formData.get('status') ?? formData.get('action') ?? '').toString().trim() as WorkerAction;
		const comment = formData.get('comment')?.toString() ?? '';
		const keptFilesJSON = formData.get('kept_files')?.toString() ?? '[]';
		const files = formData
			.getAll('result_files')
			.filter((value): value is File => value instanceof File && value.size > 0);

		if (!taskId || !action) return null;

		return { taskId, action, comment, keptFilesJSON, files };
	}

	const payload = await request.json().catch(() => null);
	if (!payload) return null;

	const taskId = payload?.task_id?.toString().trim() ?? '';
	const action = (payload?.status ?? payload?.action ?? '').toString().trim() as WorkerAction;

	if (!taskId || !action) return null;

	return { taskId, action };
};

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		const { data: profile } = await locals.supabase
			.from('profiles')
			.select('role')
			.eq('id', locals.user.id)
			.maybeSingle();

		const userRole = profile?.role ?? 'general';

		const data = await getWorkerTasks(locals.supabase, locals.user.id);

		const filtered = data.filter(t => {
			if (t.assigned_to === locals.user!.id) return true; // Always see assigned tasks
			if (userRole === 'admin') return true; // Admins see all
			if (!t.task_type) return true; // General tasks visible to all

			// Simple mapping or exact match
			// If user has "Verification Specialist" role, we might need fuzzy match or normalized slug
			// For now assuming the profile.role stores the slug (e.g. 'verification')
			return t.task_type === userRole || userRole.includes(t.task_type);
		});

		const tasks = filtered.map((task) => ({
			...task,
			reward_display: formatReward(task.reward_amount),
			deadline_display: formatDeadline(task.deadline)
		}));

		const earningStatuses = new Set(['accepted', 'completed']);
		const balance = tasks.reduce(
			(sum, task) =>
				earningStatuses.has((task.status ?? 'pending').toString())
					? sum + numericValue(task.reward_amount)
					: sum,
			0
		);

		return json({
			tasks,
			summary: {
				balance,
				balance_display: formatReward(balance),
				currency: 'USD'
			}
		});
	} catch (error) {
		console.error('Failed to load worker tasks', error);
		return json({ error: 'Unable to load worker tasks' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ locals, request }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const parsed = await parseActionPayload(request);
	if (!parsed) {
		return json({ error: 'Task ID and action are required.' }, { status: 400 });
	}

	const { taskId, action } = parsed;
	const rule = workerActionRules[action];
	if (!rule) {
		return json({ error: 'Invalid task action.' }, { status: 400 });
	}

	try {
		const { data: task, error: fetchError, status: fetchStatus } = await locals.supabase
			.from('worker_tasks')
			.select('id, assigned_to, status, submission_files')
			.eq('id', taskId)
			.maybeSingle();

		if (fetchError && fetchStatus !== 406) {
			throw fetchError;
		}

		if (!task) {
			return json({ error: 'Task not found.' }, { status: 404 });
		}

		if (rule.requireAssignment) {
			if (task.assigned_to !== locals.user.id) {
				return json({ error: 'You are not assigned to this task.' }, { status: 403 });
			}
		} else if (task.assigned_to && task.assigned_to !== locals.user.id) {
			return json({ error: 'You are not assigned to this task.' }, { status: 403 });
		}

		if (!rule.allowed.includes(task.status ?? '')) {
			return json({ error: 'This task cannot transition to the requested state.' }, { status: 400 });
		}

		if (action === 'claim' && task.assigned_to) {
			return json({ error: 'Task already assigned.' }, { status: 400 });
		}

		const updatePayload: Record<string, unknown> = rule.update({ task, userId: locals.user.id });
		let uploadedResults: SubmissionFile[] = [];
		const previousResultPaths =
			Array.isArray(task.submission_files) && task.submission_files.length > 0
				? task.submission_files
					.map((entry: { path?: string }) => entry?.path)
					.filter((path): path is string => Boolean(path))
				: [];

		if (action === 'submitted') {
			const comment = (parsed.comment ?? '').trim();
			if (comment.length === 0) {
				return json({ error: 'Submission notes are required.' }, { status: 400 });
			}

			const files = parsed.files ?? [];
			const keptFilesJSON = parsed.keptFilesJSON ?? '[]';
			const keptFilePaths = new Set(JSON.parse(keptFilesJSON));

			// Validate at least one file exists (either new or kept)
			if (files.length === 0 && keptFilePaths.size === 0) {
				return json({ error: 'Please submit at least one deliverable file (new or existing).' }, { status: 400 });
			}

			try {
				uploadedResults = await uploadResultFiles(files, locals.supabase);
			} catch (error) {
				return json(
					{ error: 'Unable to upload deliverable files.', details: (error as Error).message },
					{ status: 500 }
				);
			}

			// Filter previous files to keep only those requested
			const keptExistingFiles = Array.isArray(task.submission_files)
				? task.submission_files.filter((f: any) => keptFilePaths.has(f.path))
				: [];

			// Calculate files to remove (previous - kept)
			const filesToRemove = previousResultPaths.filter(path => !keptFilePaths.has(path));

			updatePayload.submission_comment = comment;
			updatePayload.submission_files = [...keptExistingFiles, ...uploadedResults];
			updatePayload.review_comment = null;

			// Queue removal of un-kept files
			if (filesToRemove.length > 0) {
				await removeResultFiles(filesToRemove, locals.supabase).catch(() => { /* ignore */ });
			}
		}

		let query = locals.supabase
			.from('worker_tasks')
			.update(updatePayload)
			.eq('id', taskId);

		if (action === 'claim') {
			query = query.is('assigned_to', null);
		}

		const { data: updated, error: updateError } = await query
			.select('id, status, assigned_to')
			.single();

		if (updateError) {
			if (uploadedResults.length > 0) {
				await removeResultFiles(uploadedResults.map((entry) => entry.path), locals.supabase).catch(() => {
					/* ignore cleanup error */
				});
			}
			throw updateError;
		}

		return json({ success: true, task: updated });
	} catch (error) {
		console.error('Failed to update worker task', error);
		return json({ error: 'Unable to update task status.' }, { status: 500 });
	}
};
