import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPortalUrlForRole } from '$lib/utils/portalConfig';
import { serverPortalConfig } from '$lib/utils/portalConfig.server';

const portalConfig = serverPortalConfig;
const toPortalRole = (role: string | null | undefined) =>
	role === 'admin' ? 'admin' : role === 'specialist' ? 'specialist' : 'client';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) {
		const destination = getPortalUrlForRole(toPortalRole(locals.role), portalConfig);
		throw redirect(303, destination);
	}

	return { session: null, user: null, role: null, cookies: [] };
};
