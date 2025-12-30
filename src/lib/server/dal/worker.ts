import type { SupabaseClient } from '@supabase/supabase-js';

export async function getWorkerTasks(
	supabase: SupabaseClient,
	userId: string
) {
	const { data, error } = await supabase
		.from('worker_tasks')
		.select('id,title,description,status,reward_amount,deadline,materials,assigned_to,submission_comment,submission_files,review_comment,task_type')
		.or(`assigned_to.eq.${userId},assigned_to.is.null`)
		.order('created_at', { ascending: true });

	if (error) {
		throw error;
	}

	return data ?? [];
}
