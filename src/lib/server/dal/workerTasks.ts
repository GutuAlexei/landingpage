import { env } from '$env/dynamic/public';

const SUPABASE_URL = env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.PUBLIC_SUPABASE_ANON_KEY;

export type TaskMaterial = {
	name: string;
	path: string;
	size: number;
	type: string;
	uploaded_at: string;
};

export type WorkerTaskRecord = {
	title: string;
	description: string | null;
	assigned_to: string | null;
	reward_amount: number;
	deadline: string | null;
	status: string;
	task_type: string | null;
	materials: TaskMaterial[];
};

function ensureSupabaseEnv() {
	if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
		throw new Error('Supabase public credentials are not configured.');
	}
}

export async function createWorkerTask(record: WorkerTaskRecord, accessToken: string) {
	ensureSupabaseEnv();

	if (!accessToken) {
		throw new Error('Missing Supabase access token for worker task creation.');
	}

	const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_insert_worker_task`, {
		method: 'POST',
		headers: {
			apikey: SUPABASE_ANON_KEY!,
			Authorization: `Bearer ${accessToken}`,
			'Content-Type': 'application/json',
			Prefer: 'return=representation'
		},
		body: JSON.stringify({
			p_title: record.title,
			p_description: record.description,
			p_assigned_to: record.assigned_to,
			p_reward_amount: record.reward_amount,
			p_deadline: record.deadline,
			p_status: record.status,
			p_task_type: record.task_type,
			p_materials: record.materials ?? []
		})
	});

	if (!response.ok) {
		const errorText = await response.text();
		throw new Error(errorText || 'Unable to create worker task.');
	}

	return response.json();
}

export async function deleteWorkerTask(taskId: string, accessToken: string) {
	ensureSupabaseEnv();

	if (!accessToken) {
		throw new Error('Missing Supabase access token for worker task deletion.');
	}

	const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_delete_worker_task`, {
		method: 'POST',
		headers: {
			apikey: SUPABASE_ANON_KEY!,
			Authorization: `Bearer ${accessToken}`,
			'Content-Type': 'application/json',
			Prefer: 'return=representation'
		},
		body: JSON.stringify({ p_task_id: taskId })
	});

	if (!response.ok) {
		const errorText = await response.text();
		throw new Error(errorText || 'Unable to delete worker task.');
	}

	return response.json();
}
