import { json } from '@sveltejs/kit';
import { deleteJobOpening } from '$lib/server/dal/jobOpenings';
import type { RequestHandler } from './$types';
import type { Session } from '@supabase/supabase-js';

const parseNumber = (value: FormDataEntryValue | null) => {
	if (value === null || value === undefined || value === '') return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

const syncProfileRole = async (locals: App.Locals, session: Session) => {
	const { data: profile, error } = await locals.supabase
		.from('profiles')
		.select('id, role')
		.eq('id', session.user.id)
		.maybeSingle();

	if (error && error.code !== 'PGRST116') {
		throw new Error(error.message);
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
	const title = (formData.get('title') ?? '').toString().trim();
	const department = (formData.get('department') ?? '').toString().trim() || null;
	const location = (formData.get('location') ?? '').toString().trim() || null;
	const employment_type = (formData.get('employment_type') ?? '').toString().trim();
	const description = (formData.get('description') ?? '').toString().trim() || null;
	const displayOrder = parseNumber(formData.get('display_order'));
	const is_active = formData.has('is_active');

	if (!title || !employment_type) {
		return json(
			{ error: 'Title and employment type are required.' },
			{ status: 400 }
		);
	}

	try {
		const { error } = await locals.supabase.from('job_openings').insert({
			title,
			department,
			location,
			employment_type,
			description,
			is_active,
			display_order: displayOrder
		});

		if (error) {
			return json(
				{ error: 'Unable to create job opening.', details: error.message },
				{ status: 500 }
			);
		}

		return json({ success: true });
	} catch (error) {
		return json(
			{ error: 'Unable to create job opening.', details: (error as Error).message },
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

	const jobId = (await request.json().catch(() => ({})))?.job_id;
	if (!jobId) {
		return json({ error: 'Job ID is required.' }, { status: 400 });
	}

	try {
		await deleteJobOpening(jobId, session.access_token);
		return json({ success: true });
	} catch (error) {
		return json(
			{ error: 'Unable to delete job opening.', details: (error as Error).message },
			{ status: 500 }
		);
	}
};
