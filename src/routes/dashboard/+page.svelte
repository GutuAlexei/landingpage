<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { Shield, Activity, Users, Database, ClipboardList, Plus, Trash2 } from 'lucide-svelte';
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

	const metrics = $derived(data.metrics);

	const metricNumber = (value: number | null | undefined) =>
		typeof value === 'number' && Number.isFinite(value) ? value : null;

	const metricText = (value: string | null | undefined) =>
		typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;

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
			form.reset();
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
			<div class="container-base py-4 flex justify-between items-center">
				<div class="flex items-center space-x-3">
					<div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
						<Database class="w-5 h-5 text-white" />
					</div>
					<div>
						<span class="text-white font-bold block">INFRASTRUCTURE DASHBOARD</span>
						<span class="text-slate-muted text-xs uppercase tracking-wide">Privileged Access</span>
					</div>
				</div>
				<div class="flex items-center space-x-4">
					<span class="text-slate-muted text-sm">{data.session.user.email}</span>
					<button onclick={handleSignOut} class="text-xs border border-slate-muted px-3 py-1 rounded text-slate-muted hover:text-white hover:border-white transition-colors">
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
									<div class="flex items-start justify-between gap-3">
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
									<div class="flex items-start justify-between mb-2 gap-3">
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
