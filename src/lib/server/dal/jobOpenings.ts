import { env } from '$env/dynamic/public';

const SUPABASE_URL = env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.PUBLIC_SUPABASE_ANON_KEY;

export type JobOpening = {
	id: string;
	created_at: string;
	title: string;
	department: string | null;
	location: string | null;
	employment_type: string | null;
	description: string | null;
	is_active: boolean;
	display_order: number | null;
};

function ensureSupabaseEnv() {
	if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
		throw new Error('Supabase public credentials are not configured.');
	}
}

export async function fetchJobOpenings(): Promise<JobOpening[]> {
	ensureSupabaseEnv();

	const response = await fetch(
		`${SUPABASE_URL}/rest/v1/job_openings?select=*&is_active=eq.true&order=display_order.asc,title.asc`,
		{
			headers: {
				apikey: SUPABASE_ANON_KEY!,
				Authorization: `Bearer ${SUPABASE_ANON_KEY}`
			}
		}
	);

	if (!response.ok) {
		const errorText = await response.text();
		throw new Error(errorText || 'Failed to fetch job openings');
	}

	return response.json();
}
