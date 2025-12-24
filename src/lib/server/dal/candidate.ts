import type { SupabaseClient } from '@supabase/supabase-js';

export async function getCandidateApplications(supabase: SupabaseClient, email: string) {
	const { data, error } = await supabase
		.from('job_applications')
		.select('*')
		.eq('email', email)
		.order('created_at', { ascending: false });

	if (error) {
		throw error;
	}

	return data ?? [];
}
