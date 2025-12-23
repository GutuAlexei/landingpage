import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getRoleHome } from '$lib/utils/roleRedirect';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) {
		const destination = getRoleHome(locals.role || 'client');
		throw redirect(303, destination);
	}

	return { session: null, user: null, role: null, cookies: [] };
};
