<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { Shield, Activity, Users, Database, ClipboardList, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-svelte';
	import type { Session } from '@supabase/supabase-js';
	import { invalidateAll } from '$app/navigation';

	type Metrics = {
		active_nodes: number;
		pending_validations: number;
		queue_depth: string | null;
		operational_status: string | null;
		team_access_label: string | null;
		team_access_clearance: string | null;
	};

	type JobOpening = {
		id: string;
		title: string;
		department: string | null;
		location: string | null;
		employment_type: string | null;
		is_active: boolean;
		display_order: number | null;
	};

	type WorkerTask = {
		id: string;
		title: string;
		status: string | null;
		assigned_to: string | null;
		reward_amount: number | null;
		deadline: string | null;
	};

	type Specialist = {
		id: string;
		full_name: string | null;
		status: string | null;
	};

	type JobApplication = {
		id: string;
		full_name: string;
		email: string;
		job_title: string;
		resume_url: string;
		status: string;
		created_at: string;
		status_updated_at: string | null;
		interview_scheduled_at: string | null;
		interview_mode: string | null;
		interviewer: string | null;
		admin_notes: string | null;
		decision_notes: string | null;
	};

	type ActionResult = {
		success?: boolean;
		error?: string;
		details?: string;
	};

	type DashboardPageData = {
		session: Session | null;
		profile: {
			id: string;
			full_name: string | null;
			role: string | null;
			status: string | null;
		} | null;
		metrics: Metrics | null;
		jobOpenings: JobOpening[];
		workerTasks: WorkerTask[];
		specialists: Specialist[];
		jobApplications: JobApplication[];
	};

	let { data }: { data: DashboardPageData } = $props();

	let jobFormState = $state<ActionResult | null>(null);
	let taskFormState = $state<ActionResult | null>(null);
	let submittingJob = $state(false);
	let submittingTask = $state(false);
	let deletingJobId = $state<string | null>(null);
	let jobListState = $state<ActionResult | null>(null);
	let deletingTaskId = $state<string | null>(null);
	let taskListState = $state<ActionResult | null>(null);
	let updatingApplicationId = $state<string | null>(null);
	let quickStatusUpdating = $state<string | null>(null);
	let jobApplicationState = $state<ActionResult | null>(null);

	const metrics = $derived(data.metrics);

	const metricNumber = (value: number | null | undefined) =>
		typeof value === 'number' && Number.isFinite(value) ? value : null;

	const metricText = (value: string | null | undefined) =>
		typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;

	let jobApplications = $state<JobApplication[]>(data.jobApplications ?? []);
	let collapsedApplications = $state<Record<string, boolean>>({});

	$effect(() => {
		const list = data.jobApplications ?? [];
		jobApplications = list;
		collapsedApplications = list.reduce<Record<string, boolean>>((acc, application) => {
			acc[application.id] = true;
			return acc;
		}, {});
	});

	const mergeUpdatedApplication = (updated?: JobApplication | null) => {
		if (!updated) return null;

		let mergedRecord: JobApplication | null = null;
		let found = false;
		jobApplications = jobApplications.map((application) => {
			if (application.id === updated.id) {
				found = true;
				mergedRecord = { ...application, ...updated };
				return mergedRecord;
			}
			return application;
		});

		if (!found) {
			jobApplications = [updated, ...jobApplications];
			mergedRecord = updated;
			collapsedApplications = { ...collapsedApplications, [updated.id]: true };
		}

		return mergedRecord;
	};

	const isDecisionStatus = (status: string | null | undefined) =>
		status === 'accepted' || status === 'rejected';

	const setApplicationCollapsed = (applicationId: string, collapsed: boolean) => {
		collapsedApplications = { ...collapsedApplications, [applicationId]: collapsed };
	};

	const handleApplicationUpdateResponse = (application?: JobApplication | null) => {
		const merged = mergeUpdatedApplication(application);
		if (merged && isDecisionStatus(merged.status)) {
			setApplicationCollapsed(merged.id, true);
		}
		return merged;
	};

	const applicationStatuses = [
		{ value: 'new', label: 'New' },
		{ value: 'reviewed', label: 'Reviewed' },
		{ value: 'interview_scheduled', label: 'Interview Scheduled' },
		{ value: 'accepted', label: 'Accepted' },
		{ value: 'declined', label: 'Declined by Candidate' },
		{ value: 'rejected', label: 'Rejected' }
	];

	const formatDateTime = (value: string | null) => {
		if (!value) return 'Not scheduled';
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleString();
	};

	const toLocalInputValue = (value: string | null) => {
		if (!value) return '';
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return '';
		const iso = date.toISOString();
		return iso.slice(0, 16);
	};

	const formatReward = (value: unknown) => {
		if (typeof value === 'number') {
			return Number.isFinite(value) ? value.toFixed(2) : '0.00';
		}
		if (typeof value === 'string') {
			const parsed = parseFloat(value);
			return Number.isFinite(parsed) ? parsed.toFixed(2) : '0.00';
		}
		return '0.00';
	};

	const formatDeadline = (value: string | null) => {
		if (!value) return 'No deadline';
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? 'No deadline' : date.toLocaleString();
	};

	const normalizeStatus = (value: string | null | undefined) => value ?? 'pending';

	const statusBadgeClass = (value: string | null | undefined) => {
		const status = normalizeStatus(value);
		if (status === 'completed') return 'bg-green-500/10 text-green-400';
		if (status === 'in_progress') return 'bg-blue-500/10 text-blue-trust';
		return 'bg-slate-700/40 text-slate-muted';
	};

	const applicationStatusBadge = (value: string) => {
		if (value === 'accepted') return 'bg-green-500/10 text-green-400';
		if (value === 'interview_scheduled') return 'bg-purple-500/10 text-purple-300';
		if (value === 'declined' || value === 'rejected') return 'bg-red-500/10 text-red-300';
		if (value === 'reviewed') return 'bg-blue-500/10 text-blue-300';
		return 'bg-slate-700/40 text-slate-muted';
	};


	const handleSignOut = async () => {
		try {
			await fetch('/api/auth/logout', { method: 'POST' });
		} catch (error) {
			console.error('Logout Error:', error);
		} finally {
			await supabase.auth.signOut();
			window.location.href = '/';
		}
	};

	const handleCreateJob = async (event: SubmitEvent) => {
		event.preventDefault();
		if (submittingJob) return;

		submittingJob = true;
		jobFormState = null;

		const form = event.currentTarget as HTMLFormElement;
		const formData = new FormData(form);

		try {
			const response = await fetch('/api/admin/jobs', {
				method: 'POST',
				body: formData
			});
			const payload = await response.json().catch(() => ({}));

			if (!response.ok) {
				jobFormState = {
					error: payload?.error ?? 'Unable to create job opening.',
					details: payload?.details
				};
				return;
			}

			jobFormState = { success: true };
			await invalidateAll();
		} catch (error) {
			jobFormState = { error: 'Unable to create job opening.' };
		} finally {
			submittingJob = false;
		}
	};

	const handleCreateTask = async (event: SubmitEvent) => {
		event.preventDefault();
		if (submittingTask) return;

		submittingTask = true;
		taskFormState = null;

		const form = event.currentTarget as HTMLFormElement;
		const formData = new FormData(form);

		try {
			const response = await fetch('/api/admin/worker-tasks', {
				method: 'POST',
				body: formData
			});
			const payload = await response.json().catch(() => ({}));

			if (!response.ok) {
				taskFormState = {
					error: payload?.error ?? 'Unable to create worker task.',
					details: payload?.details
				};
				return;
			}

			taskFormState = { success: true };
			form.reset();
			await invalidateAll();
		} catch (error) {
			taskFormState = { error: 'Unable to create worker task.' };
		} finally {
			submittingTask = false;
		}
	};

	const handleDeleteJob = async (jobId: string) => {
		if (!jobId || deletingJobId !== null) return;

		deletingJobId = jobId;
		jobListState = null;

		try {
			const response = await fetch('/api/admin/jobs', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ job_id: jobId })
			});
			const payload = await response.json().catch(() => ({}));

			if (!response.ok) {
				jobListState = {
					error: payload?.error ?? 'Unable to delete job opening.',
					details: payload?.details
				};
				return;
			}

			jobListState = { success: true };
			await invalidateAll();
		} catch (error) {
			jobListState = { error: 'Unable to delete job opening.' };
		} finally {
			deletingJobId = null;
		}
	};

	const handleDeleteTask = async (taskId: string) => {
		if (!taskId || deletingTaskId !== null) return;

		deletingTaskId = taskId;
		taskListState = null;

		try {
			const response = await fetch('/api/admin/worker-tasks', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ task_id: taskId })
			});
			const payload = await response.json().catch(() => ({}));

			if (!response.ok) {
				taskListState = {
					error: payload?.error ?? 'Unable to delete worker task.',
					details: payload?.details
				};
				return;
			}

			taskListState = { success: true };
			await invalidateAll();
		} catch (error) {
			taskListState = { error: 'Unable to delete worker task.' };
		} finally {
			deletingTaskId = null;
		}
	};

	const handleUpdateApplication = async (event: SubmitEvent, applicationId: string) => {
		event.preventDefault();
		if (updatingApplicationId) return;

		updatingApplicationId = applicationId;
		jobApplicationState = null;

		const form = event.currentTarget as HTMLFormElement;
		const formData = new FormData(form);

		const payload = {
			applicationId,
			status: formData.get('status')?.toString(),
			interview_at: formData.get('interview_at')?.toString() || null,
			interview_mode: formData.get('interview_mode')?.toString() || null,
			interviewer: formData.get('interviewer')?.toString() || null,
			admin_notes: formData.get('admin_notes')?.toString() || null,
			decision_notes: formData.get('decision_notes')?.toString() || null,
			send_email: formData.get('send_email') === 'on'
		};

		try {
			const response = await fetch('/api/admin/job-applications', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
			const result = await response.json().catch(() => ({}));

			if (!response.ok) {
				jobApplicationState = {
					error: result?.error ?? 'Unable to update application.',
					details: result?.details
				};
				return;
			}

			jobApplicationState = { success: true };
			const merged = handleApplicationUpdateResponse(result?.application as JobApplication | undefined);
			if (!merged) {
				await invalidateAll();
			}
		} catch (error) {
			jobApplicationState = { error: 'Unable to update application.' };
		} finally {
			updatingApplicationId = null;
		}
	};

	const quickUpdateApplicationStatus = async (
		applicationId: string,
		status: string,
		sendEmail = false
	) => {
		if (quickStatusUpdating) return;

		quickStatusUpdating = applicationId + status;
		jobApplicationState = null;

		try {
			const response = await fetch('/api/admin/job-applications', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					applicationId,
					status,
					send_email: sendEmail
				})
			});
			const result = await response.json().catch(() => ({}));

			if (!response.ok) {
				jobApplicationState = {
					error: result?.error ?? 'Unable to update application.',
					details: result?.details
				};
				return;
			}

			jobApplicationState = { success: true };
			const merged = handleApplicationUpdateResponse(result?.application as JobApplication | undefined);
			if (!merged) {
				await invalidateAll();
			}
		} catch (error) {
			jobApplicationState = { error: 'Unable to update application.' };
		} finally {
			quickStatusUpdating = null;
		}
	};
</script>

{#if !data.session}
	<div class="min-h-screen bg-slate flex items-center justify-center">
		<div class="text-white text-center space-y-2">
			<p>Your session has expired.</p>
			<a href="/login" class="btn-primary inline-block">Return to Login</a>
		</div>
	</div>
{:else}
	<div class="min-h-screen bg-slate">
		<!-- Dashboard Header -->
		<header class="bg-navy border-b border-slate-muted/20">
			<div class="container-base py-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div class="flex items-center gap-3 text-center sm:text-left">
					<div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
						<Database class="w-5 h-5 text-white" />
					</div>
					<div>
						<span class="text-white font-bold block">INFRASTRUCTURE DASHBOARD</span>
						<span class="text-slate-muted text-xs uppercase tracking-wide">Privileged Access</span>
					</div>
				</div>
				<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4 w-full sm:w-auto">
					<span class="text-slate-muted text-sm text-center sm:text-right break-words">{data.session.user.email}</span>
					<button onclick={handleSignOut} class="text-xs sm:text-sm border border-slate-muted px-4 py-2 rounded text-slate-muted hover:text-white hover:border-white transition-colors w-full sm:w-auto">
						Disconnect
					</button>
				</div>
			</div>
		</header>

		<div class="container-base py-12 space-y-10">
			<!-- Welcome Section -->
			<div>
				<h1 class="heading-lg text-white mb-2">Operational Overview</h1>
				<p class="text-slate-muted">
					{#if data.profile?.full_name}
						Welcome back, <span class="text-white font-medium">{data.profile.full_name}</span>
					{:else}
						Administrator Console
					{/if}
				</p>
			</div>

			<!-- Stats Grid -->
			<div class="grid md:grid-cols-3 gap-8">
				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-slate-light font-medium">Active Nodes</h3>
						<Activity class="w-5 h-5 text-green-400" />
					</div>
					<div class="text-3xl font-bold text-white mb-1">{metricNumber(metrics?.active_nodes) ?? '—'}</div>
					{#if metricText(metrics?.operational_status)}
						<div class="text-sm text-green-400 flex items-center">
							<span class="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></span>
							{metricText(metrics?.operational_status)}
						</div>
					{:else}
						<div class="text-sm text-slate-muted">Status unavailable</div>
					{/if}
				</div>

				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-slate-light font-medium">Pending Validations</h3>
						<Shield class="w-5 h-5 text-blue-trust" />
					</div>
					<div class="text-3xl font-bold text-white mb-1">{metricNumber(metrics?.pending_validations) ?? '—'}</div>
					<div class="text-sm text-slate-muted">
						Queue depth: {metricText(metrics?.queue_depth) ?? 'Not reported'}
					</div>
				</div>

				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-slate-light font-medium">Team Access</h3>
						<Users class="w-5 h-5 text-orange-400" />
					</div>
					<div class="text-3xl font-bold text-white mb-1">{metricText(metrics?.team_access_label) ?? '—'}</div>
					<div class="text-sm text-slate-muted">
						{metricText(metrics?.team_access_clearance) ?? 'Not reported'}
					</div>
				</div>
			</div>

			<!-- Admin Actions -->
			<div class="grid gap-8 lg:grid-cols-2">
				<div class="bg-navy rounded-lg p-8 border border-slate-muted/20">
					<div class="flex items-center justify-between mb-6">
						<div>
							<h2 class="heading-md text-white text-lg">Post New Job Opening</h2>
							<p class="text-slate-muted text-sm">Push updates directly to the public careers page.</p>
						</div>
						<Plus class="w-6 h-6 text-blue-trust" />
					</div>

					{#if jobFormState?.success}
						<div class="mb-4 rounded border border-green-400/40 bg-green-500/10 text-green-200 text-sm px-4 py-2">
							Job opening created successfully.
						</div>
					{:else if jobFormState?.error}
						<div class="mb-4 rounded border border-red-400/40 bg-red-500/10 text-red-200 text-sm px-4 py-2">
							<strong class="block">{jobFormState.error}</strong>
							{#if jobFormState.details}
								<small class="text-red-200/80">{jobFormState.details}</small>
							{/if}
						</div>
					{/if}

					<form class="space-y-4" onsubmit={handleCreateJob}>
						<div>
							<label for="title" class="block text-sm text-slate-muted mb-1">Role title</label>
							<input id="title" name="title" required class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="e.g. Senior QA Lead" />
						</div>
						<div class="grid md:grid-cols-2 gap-4">
							<div>
								<label for="department" class="block text-sm text-slate-muted mb-1">Department</label>
								<input id="department" name="department" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" />
							</div>
							<div>
								<label for="location" class="block text-sm text-slate-muted mb-1">Location</label>
								<input id="location" name="location" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="Remote / On-site" />
							</div>
						</div>
						<div>
							<label for="employment_type" class="block text-sm text-slate-muted mb-1">Employment type</label>
							<input id="employment_type" name="employment_type" required class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="Full-time / Contract" />
						</div>
						<div>
							<label for="description" class="block text-sm text-slate-muted mb-1">Short description</label>
							<textarea id="description" name="description" rows="3" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="Add a short pitch for the role"></textarea>
						</div>
						<div class="grid md:grid-cols-2 gap-4 items-center">
							<div>
								<label for="display_order" class="block text-sm text-slate-muted mb-1">Display order</label>
								<input id="display_order" name="display_order" type="number" min="0" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="0" />
							</div>
							<label class="flex items-center text-sm text-slate-muted mt-6 md:mt-0">
								<input type="checkbox" name="is_active" class="mr-2 rounded border-slate-muted bg-slate text-blue-trust focus:ring-blue-trust" checked />
								Active listing
							</label>
						</div>
						<button type="submit" class="btn-primary w-full disabled:opacity-60" disabled={submittingJob}>
							{submittingJob ? 'Publishing...' : 'Publish Job'}
						</button>
					</form>
				</div>

				<div class="bg-navy rounded-lg p-8 border border-slate-muted/20">
					<div class="flex items-center justify-between mb-6">
						<div>
							<h2 class="heading-md text-white text-lg">Create Worker Task</h2>
							<p class="text-slate-muted text-sm">Assign batches directly to specialists.</p>
						</div>
						<ClipboardList class="w-6 h-6 text-blue-trust" />
					</div>

					{#if taskFormState?.success}
						<div class="mb-4 rounded border border-green-400/40 bg-green-500/10 text-green-200 text-sm px-4 py-2">
							Task created successfully.
						</div>
					{:else if taskFormState?.error}
						<div class="mb-4 rounded border border-red-400/40 bg-red-500/10 text-red-200 text-sm px-4 py-2">
							<strong class="block">{taskFormState.error}</strong>
							{#if taskFormState.details}
								<small class="text-red-200/80">{taskFormState.details}</small>
							{/if}
						</div>
					{/if}

					<form class="space-y-4" onsubmit={handleCreateTask}>
						<div>
							<label for="task_title" class="block text-sm text-slate-muted mb-1">Task title</label>
							<input id="task_title" name="task_title" required class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="e.g. KYB Batch - 48 files" />
						</div>
						<div>
							<label for="task_description" class="block text-sm text-slate-muted mb-1">Instructions</label>
							<textarea id="task_description" name="task_description" rows="3" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="Add key deliverables or data sources"></textarea>
						</div>
						<div>
							<label for="assigned_to" class="block text-sm text-slate-muted mb-1">Assign to specialist</label>
							<select id="assigned_to" name="assigned_to" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust">
								<option value="">Unassigned (pool)</option>
								{#each data.specialists as specialist}
									<option value={specialist.id}>
										{specialist.full_name ?? 'Unnamed Specialist'} · {specialist.status ?? 'pending'}
									</option>
								{/each}
							</select>
						</div>
						<div class="grid md:grid-cols-2 gap-4">
							<div>
								<label for="reward_amount" class="block text-sm text-slate-muted mb-1">Reward amount (USD)</label>
								<input id="reward_amount" name="reward_amount" type="number" step="0.01" min="0" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="0.00" />
							</div>
							<div>
								<label for="deadline" class="block text-sm text-slate-muted mb-1">Deadline</label>
								<input id="deadline" name="deadline" type="datetime-local" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" />
							</div>
						</div>
						<div>
							<label for="status" class="block text-sm text-slate-muted mb-1">Initial status</label>
							<select id="status" name="status" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust">
								<option value="pending">Pending</option>
								<option value="in_progress">In Progress</option>
								<option value="completed">Completed</option>
							</select>
						</div>
						<button type="submit" class="btn-primary w-full disabled:opacity-60" disabled={submittingTask}>
							{submittingTask ? 'Assigning...' : 'Add Task'}
						</button>
					</form>
				</div>
			</div>

			<div class="bg-navy rounded-lg p-6 border border-slate-muted/20">
				<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
					<h3 class="text-white font-semibold">Job Applications Pipeline</h3>
					<span class="text-xs text-slate-muted uppercase">{jobApplications.length} applications</span>
				</div>
				{#if jobApplicationState?.success}
					<div class="mb-4 rounded border border-green-400/40 bg-green-500/10 text-green-200 text-sm px-4 py-2">
						Application updated successfully.
					</div>
				{:else if jobApplicationState?.error}
					<div class="mb-4 rounded border border-red-400/40 bg-red-500/10 text-red-200 text-sm px-4 py-2">
						<strong class="block">{jobApplicationState.error}</strong>
						{#if jobApplicationState.details}
							<small class="text-red-200/80">{jobApplicationState.details}</small>
						{/if}
					</div>
				{/if}
				{#if jobApplications.length === 0}
					<div class="text-slate-muted text-sm">No applications received yet.</div>
				{:else}
					<div class="space-y-6">
						{#each jobApplications as application}
							<div class="bg-slate/40 rounded-lg p-4 border border-slate-muted/10">
								<div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between mb-4">
									<div>
										<h4 class="text-white font-semibold">{application.full_name}</h4>
										<p class="text-sm text-slate-muted">{application.email}</p>
										<p class="text-sm text-slate-muted">Applied for {application.job_title}</p>
										<p class="text-xs text-slate-muted">
											Submitted {new Date(application.created_at).toLocaleString()}
										</p>
										<a
											href={`/portal/resume/${encodeURIComponent(application.resume_url)}`}
											target="_blank"
											rel="noreferrer"
											class="text-xs text-blue-trust hover:text-blue-300 underline"
										>
											View Resume
										</a>
									</div>
									<div class="text-right space-y-1">
										<span class={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${applicationStatusBadge(application.status)}`}>
											{application.status.replace('_', ' ')}
										</span>
										<p class="text-xs text-slate-muted">
											Last update: {application.status_updated_at ? new Date(application.status_updated_at).toLocaleString() : '—'}
										</p>
										<p class="text-xs text-slate-muted">
											Interview: {formatDateTime(application.interview_scheduled_at)}
										</p>
									</div>
								</div>

								{#if collapsedApplications[application.id]}
									<div class="flex justify-end mt-[-0.5rem]">
										<button
											type="button"
											class="inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-muted/30 text-blue-trust hover:text-blue-300 transition-colors"
											onclick={() => setApplicationCollapsed(application.id, false)}
											aria-label="Expand application details"
										>
											<span class="sr-only">Expand application details</span>
											<ChevronDown class="w-4 h-4" />
										</button>
									</div>
								{:else}
									<div class="flex flex-wrap gap-3 mb-4">
										<button
											type="button"
											class="px-4 py-2 rounded bg-green-500/10 text-green-300 text-sm border border-green-400/40 disabled:opacity-50"
											onclick={() => quickUpdateApplicationStatus(application.id, 'accepted', true)}
											disabled={quickStatusUpdating === application.id + 'accepted'}
										>
											{quickStatusUpdating === application.id + 'accepted' ? 'Updating...' : 'Accept'}
										</button>
										<button
											type="button"
											class="px-4 py-2 rounded bg-red-500/10 text-red-300 text-sm border border-red-400/40 disabled:opacity-50"
											onclick={() => quickUpdateApplicationStatus(application.id, 'rejected', true)}
											disabled={quickStatusUpdating === application.id + 'rejected'}
										>
											{quickStatusUpdating === application.id + 'rejected' ? 'Updating...' : 'Decline'}
										</button>
										<div class="flex-1 flex justify-end mt-[-0.5rem]">
											<button
												type="button"
												class="inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-muted/30 text-blue-trust hover:text-blue-300 transition-colors"
												onclick={() => setApplicationCollapsed(application.id, true)}
												aria-label="Collapse application details"
											>
												<span class="sr-only">Collapse application details</span>
												<ChevronUp class="w-4 h-4" />
											</button>
										</div>
									</div>

									<form class="grid gap-4 md:grid-cols-2" onsubmit={(event) => handleUpdateApplication(event, application.id)}>
										<div>
											<label class="block text-sm text-slate-muted mb-1" for={`status-${application.id}`}>Status</label>
											<select
												id={`status-${application.id}`}
												name="status"
												class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust"
												value={application.status}
											>
												{#each applicationStatuses as option}
													<option value={option.value}>{option.label}</option>
												{/each}
											</select>
										</div>

									<div>
										<label class="block text-sm text-slate-muted mb-1" for={`interview-${application.id}`}>
											{application.status === 'accepted' ? 'First day meeting' : 'Interview date'}
										</label>
										<input
											type="datetime-local"
											id={`interview-${application.id}`}
											name="interview_at"
											class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust"
											value={toLocalInputValue(application.interview_scheduled_at)}
										/>
										{#if application.status === 'accepted'}
											<p class="text-xs text-slate-muted mt-1">Schedule their onboarding kick-off.</p>
										{/if}
									</div>

									<div>
										<label class="block text-sm text-slate-muted mb-1" for={`mode-${application.id}`}>
											{application.status === 'accepted' ? 'Meeting details' : 'Interview mode'}
										</label>
										<input
											type="text"
											id={`mode-${application.id}`}
											name="interview_mode"
											class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust"
											value={application.interview_mode ?? ''}
											placeholder={application.status === 'accepted' ? 'Location / video link' : 'Zoom / On-site / Phone'}
										/>
									</div>

									<div>
										<label class="block text-sm text-slate-muted mb-1" for={`interviewer-${application.id}`}>
											{application.status === 'accepted' ? 'Onboarding host' : 'Interviewer'}
										</label>
										<input
											type="text"
											id={`interviewer-${application.id}`}
											name="interviewer"
											class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust"
											value={application.interviewer ?? ''}
											placeholder={application.status === 'accepted' ? 'Assign onboarding lead' : 'Assign interviewer'}
										/>
									</div>

										<div class="md:col-span-2">
											<label class="block text-sm text-slate-muted mb-1" for={`admin-notes-${application.id}`}>Internal notes</label>
											<textarea
												id={`admin-notes-${application.id}`}
												name="admin_notes"
												rows="2"
												class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust"
											>{application.admin_notes ?? ''}</textarea>
										</div>

										<div class="md:col-span-2">
											<label class="block text-sm text-slate-muted mb-1" for={`decision-notes-${application.id}`}>Applicant-facing notes</label>
											<textarea
												id={`decision-notes-${application.id}`}
												name="decision_notes"
												rows="2"
												class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust"
												placeholder="This text is included in the applicant notification email."
											>{application.decision_notes ?? ''}</textarea>
										</div>

										<div class="flex items-center gap-2 text-sm text-slate-muted">
											<input
												type="checkbox"
												name="send_email"
												id={`send-email-${application.id}`}
												class="rounded border-slate-muted bg-slate text-blue-trust focus:ring-blue-trust"
											/>
											<label for={`send-email-${application.id}`}>Send email update to applicant</label>
										</div>

										<div class="md:col-span-2 flex justify-end">
											<button
												type="submit"
												class="btn-primary disabled:opacity-60"
												disabled={updatingApplicationId === application.id}
											>
												{updatingApplicationId === application.id ? 'Updating...' : 'Update Application'}
											</button>
										</div>
									</form>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Live Data Tables -->
			<div class="grid gap-8 lg:grid-cols-2">
				<div class="bg-navy rounded-lg p-6 border border-slate-muted/20">
					<div class="flex justify-between items-center mb-4">
						<h3 class="text-white font-semibold">Current Job Openings</h3>
						<span class="text-xs text-slate-muted uppercase">{data.jobOpenings.length} roles</span>
					</div>
					{#if jobListState?.success}
						<div class="mb-4 rounded border border-green-400/40 bg-green-500/10 text-green-200 text-sm px-4 py-2">
							Job opening removed successfully.
						</div>
					{:else if jobListState?.error}
						<div class="mb-4 rounded border border-red-400/40 bg-red-500/10 text-red-200 text-sm px-4 py-2">
							<strong class="block">{jobListState.error}</strong>
							{#if jobListState.details}
								<small class="text-red-200/80">{jobListState.details}</small>
							{/if}
						</div>
					{/if}
					{#if data.jobOpenings.length === 0}
						<div class="text-slate-muted text-sm">No job openings published yet.</div>
					{:else}
						<div class="space-y-4">
							{#each data.jobOpenings as job}
								<div class="bg-slate/40 rounded-lg p-4 border border-slate-muted/10">
									<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
										<div>
											<p class="text-white font-semibold">{job.title}</p>
											<p class="text-slate-muted text-sm">
												{job.department ?? 'General'} · {job.location ?? 'Remote'} · {job.employment_type ?? 'N/A'}
											</p>
										</div>
										<div class="flex items-center gap-2">
											<span class={`text-xs font-semibold px-2 py-1 rounded ${
												job.is_active ? 'bg-green-500/10 text-green-400' : 'bg-slate-700/40 text-slate-muted'
											}`}>
												{job.is_active ? 'Active' : 'Hidden'}
											</span>
											<button
												type="button"
												aria-label="Delete job opening"
												class="text-red-300 hover:text-white transition-colors disabled:opacity-40"
												onclick={() => handleDeleteJob(job.id)}
												disabled={deletingJobId === job.id}
											>
												<Trash2 class="w-4 h-4" />
											</button>
										</div>
									</div>
									{#if job.display_order !== null}
										<p class="text-xs text-slate-muted mt-2">Order: {job.display_order}</p>
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</div>

				<div class="bg-navy rounded-lg p-6 border border-slate-muted/20">
					<div class="flex justify-between items-center mb-4">
						<h3 class="text-white font-semibold">Recent Worker Tasks</h3>
						<span class="text-xs text-slate-muted uppercase">Last {data.workerTasks.length} records</span>
					</div>
					{#if taskListState?.success}
						<div class="mb-4 rounded border border-green-400/40 bg-green-500/10 text-green-200 text-sm px-4 py-2">
							Task removed successfully.
						</div>
					{:else if taskListState?.error}
						<div class="mb-4 rounded border border-red-400/40 bg-red-500/10 text-red-200 text-sm px-4 py-2">
							<strong class="block">{taskListState.error}</strong>
							{#if taskListState.details}
								<small class="text-red-200/80">{taskListState.details}</small>
							{/if}
						</div>
					{/if}
					{#if data.workerTasks.length === 0}
						<div class="text-slate-muted text-sm">No worker tasks have been created yet.</div>
					{:else}
						<div class="space-y-4">
							{#each data.workerTasks as task}
								<div class="bg-slate/40 rounded-lg p-4 border border-slate-muted/10">
									<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-2">
										<div>
											<h4 class="text-white font-semibold">{task.title}</h4>
											<span class={`inline-block mt-1 text-xs font-semibold px-2 py-1 rounded ${statusBadgeClass(task.status)}`}>
												{normalizeStatus(task.status).replace('_', ' ')}
											</span>
										</div>
										<button
											type="button"
											aria-label="Delete task"
											class="text-red-300 hover:text-white transition-colors disabled:opacity-40"
											onclick={() => handleDeleteTask(task.id)}
											disabled={deletingTaskId === task.id}
										>
											<Trash2 class="w-4 h-4" />
										</button>
									</div>
									<p class="text-sm text-slate-muted mb-2">
										Assignee: {task.assigned_to ?? 'Unassigned'}
									</p>
									<div class="flex items-center text-sm text-slate-muted gap-4">
										<span>${formatReward(task.reward_amount)}</span>
										<span>{formatDeadline(task.deadline)}</span>
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
{/if}
