import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

const WORKER_ACCESS_ROLES = new Set(['specialist']);

export const load: LayoutServerLoad = async ({ locals, url }) => {
	const user = locals.user;
	const role = locals.role ?? 'anon';
	const path = url.pathname;

	if (!user) {
		throw redirect(303, '/login');
	}

	const {
		data: { session },
	} = await locals.supabase.auth.getSession();

	const inWorkerSection = path.startsWith('/portal/worker');
	const inCandidateSection = path.startsWith('/portal/candidate');

	// Direct /portal requests should land on the correct workspace
	if (path === '/portal' || path === '/portal/') {
		if (WORKER_ACCESS_ROLES.has(role)) {
			throw redirect(303, '/portal/worker');
		}
		return { role, user, session };
	}

	if (inWorkerSection && role === 'admin') {
		throw redirect(303, '/dashboard');
	}

	if (inWorkerSection && !WORKER_ACCESS_ROLES.has(role)) {
		throw redirect(303, '/portal/candidate');
	}

	if (inCandidateSection && role === 'specialist') {
		throw redirect(303, '/portal/worker');
	}

	if (inCandidateSection && role === 'admin') {
		throw redirect(303, '/dashboard');
	}

	return { role, user, session };
};
