import type { SupabaseClient } from '@supabase/supabase-js';

export async function getWorkerTasks(
	supabase: SupabaseClient,
	userId: string
) {
	const { data, error } = await supabase
		.from('worker_tasks')
		.select('id,title,description,status,reward_amount,deadline')
		.eq('assigned_to', userId)
		.order('created_at', { ascending: true });

	if (error) {
		throw error;
	}

	return data ?? [];
}
