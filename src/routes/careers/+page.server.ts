import type { PageServerLoad } from './$types';
import { fetchJobOpenings } from '$lib/server/dal/jobOpenings';

export const load: PageServerLoad = async () => {
	try {
		const jobs = await fetchJobOpenings();
		return { jobs };
	} catch (error) {
		console.error('Failed to load job openings', error);
		return {
			jobs: []
		};
	}
};
