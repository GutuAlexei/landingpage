import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const TASK_RESULT_BUCKET = 'task-results';

export const GET: RequestHandler = async ({ params, locals }) => {
	const user = locals.user;

	if (!user) {
		throw error(401, 'Unauthorized');
	}

	const file = params.file;

	if (!file) {
		throw error(400, 'Missing file reference');
	}

	const filterValue = JSON.stringify([{ path: file }]);

	const { data: task, error: taskError } = await locals.supabase
		.from('worker_tasks')
		.select('id, assigned_to, submission_files')
		.contains('submission_files', filterValue)
		.maybeSingle();

	if (taskError) {
		throw error(500, taskError.message);
	}

	if (!task) {
		throw error(404, 'Task file not found');
	}

	const isAdmin = locals.role === 'admin';
	const isOwner = task.assigned_to === user.id;

	if (!isAdmin && !isOwner) {
		throw error(403, 'Not allowed to view this document');
	}

	const material = Array.isArray(task.submission_files)
		? task.submission_files.find((item: { path?: string }) => item?.path === file)
		: null;

	if (!material) {
		throw error(404, 'File metadata missing.');
	}

	const { data, error: downloadError } = await locals.supabase.storage
		.from(TASK_RESULT_BUCKET)
		.download(file);

	if (downloadError || !data) {
		throw error(404, 'Unable to download file.');
	}

	const buffer = await data.arrayBuffer();

	return new Response(buffer, {
		headers: {
			'Content-Type': (material as { type?: string })?.type ?? 'application/octet-stream',
			'Content-Disposition': `attachment; filename="${encodeURIComponent(
				(material as { name?: string })?.name ?? file
			)}"`,
			'Cache-Control': 'private, max-age=60'
		}
	});
};
