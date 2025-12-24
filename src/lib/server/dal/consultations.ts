import { env } from '$env/dynamic/public';

const SUPABASE_URL = env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.PUBLIC_SUPABASE_ANON_KEY;

export type ConsultationRecord = {
	contact_name: string;
	contact_email: string;
	company_name?: string | null;
	project_scope?: string | null;
	preferred_times: string;
};

function ensureSupabaseEnv() {
	if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
		throw new Error('Supabase public credentials are not configured.');
	}
}

export async function createConsultationRequest(record: ConsultationRecord) {
	ensureSupabaseEnv();

	const response = await fetch(`${SUPABASE_URL}/rest/v1/consultation_requests`, {
		method: 'POST',
		headers: {
			apikey: SUPABASE_ANON_KEY!,
			Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
			'Content-Type': 'application/json',
			Prefer: 'return=representation'
		},
		body: JSON.stringify(record)
	});

	if (!response.ok) {
		const errorText = await response.text();
		throw new Error(errorText || 'Failed to create consultation request');
	}

	return response.json();
}
