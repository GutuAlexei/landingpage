import type { PageServerLoad } from './$types';
import { getCandidateApplications } from '$lib/server/dal/candidate';

export const load: PageServerLoad = async ({ locals }) => {
	const email = locals.user?.email;

	if (!email) {
		return { applications: [] };
	}

	try {
		const applications = await getCandidateApplications(locals.supabase, email);
		return { applications };
	} catch (error) {
		console.error('Failed to load job applications', error);
		return { applications: [] };
	}
};
