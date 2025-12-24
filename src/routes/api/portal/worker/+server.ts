import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkerTasks } from '$lib/server/dal/worker';

const numericValue = (value: unknown) => {
	if (typeof value === 'number') return value;
	if (typeof value === 'string') {
		const parsed = parseFloat(value);
		return Number.isFinite(parsed) ? parsed : 0;
	}
	return 0;
};

const formatReward = (value: unknown) => numericValue(value).toFixed(2);

const formatDeadline = (value: unknown) => {
	if (!value) return 'No deadline';
	const date = new Date(value as string);
	return Number.isNaN(date.getTime()) ? 'No deadline' : date.toLocaleString();
};

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		const data = await getWorkerTasks(locals.supabase, locals.user.id);

		const tasks = data.map((task) => ({
			...task,
			reward_display: formatReward(task.reward_amount),
			deadline_display: formatDeadline(task.deadline)
		}));

		const balance = tasks.reduce((sum, task) => sum + numericValue(task.reward_amount), 0);

		return json({
			tasks,
			summary: {
				balance,
				balance_display: formatReward(balance),
				currency: 'USD'
			}
		});
	} catch (error) {
		console.error('Failed to load worker tasks', error);
		return json({ error: 'Unable to load worker tasks' }, { status: 500 });
	}
};
