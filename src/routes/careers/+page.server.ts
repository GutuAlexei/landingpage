import type { PageServerLoad } from './$types';
import { fetchJobOpenings } from '$lib/server/dal/jobOpenings';

export const load: PageServerLoad = async ({ locals }) => {
	try {
		const jobsPromise = fetchJobOpenings();
		const session = (await locals.getSession?.()) ?? null;
		const user = session?.user ?? null;

		let prefill: { name?: string; email?: string; linkedin?: string } | null = null;
		if (user) {
			const metadata = user.user_metadata ?? {};
			const nameFromMeta =
				metadata.full_name ||
				[metadata.first_name, metadata.last_name].filter(Boolean).join(' ').trim();
			const fallbackName = user.email?.split('@')[0] ?? '';

			prefill = {
				name: (nameFromMeta || fallbackName || '').trim() || undefined,
				email: user.email ?? undefined,
				linkedin: metadata.linkedin ?? undefined
			};
		}

		const jobs = await jobsPromise;
		return { jobs, prefill };
	} catch (error) {
		console.error('Failed to load job openings', error);
		return {
			jobs: [],
			prefill: null
		};
	}
};
