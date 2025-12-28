import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

const ensureAdmin = (locals: App.Locals) => {
	if (locals.role !== 'admin') {
		throw error(403, 'Admin access required');
	}
};

export const load: PageServerLoad = async ({ locals }) => {
	ensureAdmin(locals);

	const session = (await locals.getSession?.()) ?? null;

	if (!session) {
		throw redirect(303, '/login');
	}

	const supabase = locals.supabase;
	const userId = session.user.id;

	const [
		{ data: profile },
		{ data: metricsRow },
		{ data: jobOpenings },
		{ data: workerTasks },
		{ data: specialists },
		{ data: jobApplications }
	] = await Promise.all([
		supabase.from('profiles').select('id, full_name, role, status').eq('id', userId).single(),
		supabase
			.from('admin_dashboard_metrics')
			.select(
				'id, snapshot_date, active_nodes, pending_validations, queue_depth, operational_status, team_access_label, team_access_clearance'
			)
			.order('snapshot_date', { ascending: false })
			.limit(1)
			.maybeSingle(),
		supabase
			.from('job_openings')
			.select('id, title, department, location, employment_type, is_active, display_order, created_at')
			.order('display_order', { ascending: true })
			.order('created_at', { ascending: true }),
		supabase
			.from('worker_tasks')
			.select('id, title, status, assigned_to, reward_amount, deadline, materials, submission_comment, submission_files, review_comment')
			.order('created_at', { ascending: false })
			.limit(10),
		supabase
			.from('profiles')
			.select('id, full_name, status')
			.eq('role', 'specialist')
			.order('full_name', { ascending: true }),
		supabase
			.from('job_applications')
			.select(
				'id, full_name, email, job_title, resume_url, status, created_at, status_updated_at, interview_scheduled_at, interview_mode, interviewer, admin_notes, decision_notes'
			)
			.order('created_at', { ascending: false })
			.limit(50)
	]);

	return {
		session,
		profile,
		metrics: metricsRow,
		jobOpenings: jobOpenings ?? [],
		workerTasks: workerTasks ?? [],
		specialists: specialists ?? [],
		jobApplications: jobApplications ?? []
	};
};
