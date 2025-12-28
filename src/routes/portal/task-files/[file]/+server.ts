import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const TASK_MATERIALS_BUCKET = 'task-materials';

export const GET: RequestHandler = async ({ params, locals }) => {
	const user = locals.user;

	if (!user) {
		throw error(401, 'Unauthorized');
	}

	const file = params.file;

	if (!file) {
		throw error(400, 'Missing file reference');
	}

	const materialFilter = JSON.stringify([{ path: file }]);

	const { data: task, error: taskError } = await locals.supabase
		.from('worker_tasks')
		.select('id, assigned_to, materials')
		.contains('materials', materialFilter)
		.maybeSingle();

	if (taskError) {
		throw error(500, taskError.message);
	}

	if (!task) {
		throw error(404, 'Task file not found');
	}

	const isAdmin = locals.role === 'admin';
	const isAssigned = task.assigned_to === user.id;
	const isUnassigned = task.assigned_to === null;

	if (!isAdmin && !isAssigned && !isUnassigned) {
		throw error(403, 'You are not allowed to access this file.');
	}

	const material = Array.isArray(task.materials)
		? task.materials.find((item: { path?: string }) => item?.path === file)
		: null;

	if (!material) {
		throw error(404, 'File metadata missing.');
	}

	const { data, error: storageError } = await locals.supabase.storage
		.from(TASK_MATERIALS_BUCKET)
		.download(file);

	if (storageError || !data) {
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
