import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals }) => {
	const user = locals.user;
	if (!user) {
		throw error(401, 'Unauthorized');
	}

	const file = params.file;
	if (!file) {
		throw error(400, 'Missing document reference');
	}

	const { data: application, error: appError } = await locals.supabase
		.from('job_applications')
		.select('email')
		.eq('resume_url', file)
		.maybeSingle();

	if (appError) {
		throw error(500, appError.message);
	}

	if (!application) {
		throw error(404, 'Document not found');
	}

	const requesterIsOwner = application.email === user.email;
	const requesterIsAdmin = locals.role === 'admin';

	if (!requesterIsOwner && !requesterIsAdmin) {
		throw error(403, 'Not allowed to view this document');
	}

	const { data, error: storageError } = await locals.supabase.storage
		.from('resumes')
		.download(file);

	if (storageError || !data) {
		throw error(404, 'Unable to load document');
	}

	const buffer = await data.arrayBuffer();

	return new Response(buffer, {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Disposition': `inline; filename="${encodeURIComponent(file)}"`,
			'Cache-Control': 'private, max-age=60',
		},
	});
};
