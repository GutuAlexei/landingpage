<script lang="ts">
	import { onMount } from 'svelte';
	import { CheckSquare, DollarSign, Clock, AlertCircle, Paperclip, FileText, Upload, Trash2 } from 'lucide-svelte';

type SubmissionDraftFile = {
	id: string;
	file: File;
};

type ExistingSubmissionFile = {
	name: string;
	path: string;
	size: number;
    type: string;
};

type SubmissionDraft = {
	comment: string;
    existingFiles: ExistingSubmissionFile[];
	files: SubmissionDraftFile[];
};

let tasks = $state<any[]>([]);
let loading = $state(true);
let totalBalance = $state('0.00');
let errorMessage = $state('');

const TASK_TABS = [
	{ id: 'pool', label: 'Task Pool' },
	{ id: 'active', label: 'Active Tasks' },
	{ id: 'submitted', label: 'Submitted Tasks' }
];

const tabFilters: Record<string, (task: any) => boolean> = {
	pool: (task) => !task.assigned_to && task.status === 'pending',
	active: (task) =>
		Boolean(task.assigned_to) && (task.status === 'pending' || task.status === 'in_progress'),
	submitted: (task) =>
		['submitted', 'accepted', 'denied', 'completed'].includes(task.status ?? 'pending')
};

let activeTab = $state<string>('pool');
const emptyTabText: Record<string, string> = {
	pool: 'No open pool tasks right now. Check back soon.',
	active: 'You have no active assignments yet.',
	submitted: 'You have not submitted or completed any tasks yet.'
};

const fileSizeDisplay = (value: unknown) => {
	const bytes =
		typeof value === 'number' && Number.isFinite(value) ? value : Number(value) || 0;
	if (bytes <= 0) return '0 B';
	const units = ['B', 'KB', 'MB', 'GB'];
	const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
	const normalized = bytes / Math.pow(1024, exponent);
	return `${normalized.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
};

const statusPillClass = (status: string | null | undefined) => {
	const value = status ?? 'pending';
	if (value === 'in_progress') return 'bg-blue-500/10 text-blue-trust';
	if (value === 'submitted') return 'bg-purple-500/10 text-purple-300';
	if (value === 'accepted' || value === 'completed') return 'bg-green-500/10 text-green-400';
	if (value === 'denied') return 'bg-red-500/10 text-red-300';
	return 'bg-slate-700/50 text-slate-muted';
};

const generateDraftId = () => {
	if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
		return crypto.randomUUID();
	}
	return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

let tabCounts = $state<Record<string, number>>({
	pool: 0,
	active: 0,
	submitted: 0
});
let visibleTasks = $state<any[]>([]);
let updatingTaskId = $state<string | null>(null);
let submissionDrafts = $state<Record<string, SubmissionDraft>>({});
let editingTaskIds = $state<Record<string, boolean>>({});

const toggleEditTask = (taskId: string, initialComment: string | null, existingFiles: any[] | null) => {
	if (editingTaskIds[taskId]) {
		const next = { ...editingTaskIds };
		delete next[taskId];
		editingTaskIds = next;
		resetSubmissionDraft(taskId);
	} else {
		editingTaskIds = { ...editingTaskIds, [taskId]: true };
        const draft = getSubmissionDraft(taskId);
        setSubmissionDraft(taskId, { 
            ...draft, 
            comment: initialComment ?? '',
            existingFiles: existingFiles?.map(f => ({
                name: f.name,
                path: f.path,
                size: f.size,
                type: f.type
            })) ?? []
        });
	}
};

const actionPending = (taskId: string, action: 'claim' | 'in_progress' | 'submitted') =>
	updatingTaskId === `${taskId}:${action}`;

const getSubmissionDraft = (taskId: string): SubmissionDraft => {
	return submissionDrafts[taskId] ?? { comment: '', existingFiles: [], files: [] };
};

const setSubmissionDraft = (taskId: string, draft: SubmissionDraft) => {
	submissionDrafts = { ...submissionDrafts, [taskId]: draft };
};

const resetSubmissionDraft = (taskId: string) => {
	const nextDrafts = { ...submissionDrafts };
	delete nextDrafts[taskId];
	submissionDrafts = nextDrafts;
};

const updateSubmissionComment = (taskId: string, comment: string) => {
	const draft = getSubmissionDraft(taskId);
	setSubmissionDraft(taskId, { ...draft, comment });
};

const addSubmissionFiles = (taskId: string, files: FileList | File[]) => {
	const draft = getSubmissionDraft(taskId);
	const additions: SubmissionDraftFile[] = Array.from(files).map((file) => ({
		id: generateDraftId(),
		file
	}));
	if (additions.length === 0) return;
	setSubmissionDraft(taskId, { ...draft, files: [...draft.files, ...additions] });
};

const removeSubmissionFile = (taskId: string, fileId: string) => {
	const draft = getSubmissionDraft(taskId);
	setSubmissionDraft(taskId, {
		...draft,
		files: draft.files.filter((entry) => entry.id !== fileId)
	});
};

const removeExistingFile = (taskId: string, path: string) => {
    const draft = getSubmissionDraft(taskId);
    setSubmissionDraft(taskId, {
        ...draft,
        existingFiles: draft.existingFiles.filter((entry) => entry.path !== path)
    });
};

$effect(() => {
	const counts: Record<string, number> = {};
	let currentVisible = tasks;

	for (const tab of TASK_TABS) {
		const filter = tabFilters[tab.id];
		const filtered = filter ? tasks.filter(filter) : tasks;
		counts[tab.id] = filtered.length;
		if (tab.id === activeTab) {
			currentVisible = filtered;
		}
	}

	tabCounts = counts;
	visibleTasks = currentVisible;
});

$effect(() => {
	const validTaskIds = new Set(tasks.map((task) => task.id));
	let changed = false;
	const nextDrafts: Record<string, SubmissionDraft> = {};

	for (const [key, draft] of Object.entries(submissionDrafts)) {
		if (validTaskIds.has(key)) {
			nextDrafts[key] = draft;
		} else {
			changed = true;
		}
	}

	if (changed) {
		submissionDrafts = nextDrafts;
	}
});

const loadTasks = async (showSpinner = true) => {
	if (showSpinner) {
		loading = true;
	}
	errorMessage = '';

	try {
		const response = await fetch('/api/portal/worker');
		if (!response.ok) {
			throw new Error('Unable to load tasks');
		}
		const payload = await response.json();
		tasks = payload.tasks ?? [];
		totalBalance = payload.summary?.balance_display ?? '0.00';
	} catch (error) {
		console.error('Failed to load worker data', error);
		errorMessage = 'Unable to load your workspace data right now.';
	} finally {
		if (showSpinner) {
			loading = false;
		}
	}
};

const updateTaskStatus = async (taskId: string, status: 'claim' | 'in_progress' | 'submitted'): Promise<boolean> => {
	if (updatingTaskId) return false;
	updatingTaskId = `${taskId}:${status}`;
	errorMessage = '';

	try {
		let response: Response;

		if (status === 'submitted') {
			const draft = getSubmissionDraft(taskId);
			const comment = draft.comment.trim();
			if (comment.length === 0) {
				errorMessage = 'Please provide review notes before submitting.';
				updatingTaskId = null;
				return false;
			}
			if (draft.files.length === 0 && draft.existingFiles.length === 0) {
				errorMessage = 'Please upload at least one result file.';
				updatingTaskId = null;
				return false;
			}

			const formData = new FormData();
			formData.append('task_id', taskId);
			formData.append('status', 'submitted');
			formData.append('comment', comment);
			
            const keptPaths = draft.existingFiles.map(f => f.path);
            formData.append('kept_files', JSON.stringify(keptPaths));

			draft.files.forEach((entry) => {
				formData.append('result_files', entry.file, entry.file.name);
			});

			response = await fetch('/api/portal/worker', {
				method: 'POST',
				body: formData
			});
		} else {
			response = await fetch('/api/portal/worker', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ task_id: taskId, status })
			});
		}

		if (!response.ok) {
			const payload = await response.json().catch(() => ({}));
			errorMessage = payload?.error ?? 'Unable to update task.';
			return false;
		}

		await loadTasks(false);
		if (status === 'submitted') {
			resetSubmissionDraft(taskId);
		}
        return true;
	} catch (error) {
		console.error('Failed to update task', error);
		errorMessage = 'Unable to update task.';
        return false;
	} finally {
		updatingTaskId = null;
	}
};

onMount(() => {
	loadTasks();
});
</script>

<div class="space-y-8">
    <!-- Header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="heading-md text-white text-green-400">Worker Workspace</h1>
			<p class="text-slate-muted">Verified Specialist • <span class="text-white">Active</span></p>
		</div>
        <div class="bg-navy-light px-4 py-2 rounded-lg border border-green-500/20 flex flex-col items-end">
            <span class="text-xs text-slate-muted uppercase tracking-wider">Current Balance</span>
            <span class="text-xl font-bold text-green-400 flex items-center">
                <DollarSign class="w-4 h-4 mr-0.5" />
                {totalBalance}
            </span>
        </div>
	</div>

    <!-- Task Workspace -->
    <div>
        <div class="flex items-center gap-2 text-white font-semibold mb-4">
            <CheckSquare class="w-5 h-5 text-blue-trust" />
            <span>Task Workspace</span>
        </div>

        {#if loading}
            <div class="bg-navy p-8 rounded-lg border border-slate-muted/20 flex justify-center">
                <span class="text-slate-muted text-sm">Loading your tasks...</span>
            </div>
        {:else}
            {#if errorMessage}
                <div class="bg-red-900/30 border border-red-500/40 text-red-200 text-sm p-4 rounded-lg mb-4">
                    {errorMessage}
                </div>
            {/if}
            <div class="flex flex-wrap gap-2 mb-6">
                {#each TASK_TABS as tab}
                    <button
                        type="button"
                        class={`px-4 py-2 rounded-full border text-sm transition-colors ${
                            activeTab === tab.id
                                ? 'bg-blue-trust text-white border-blue-trust'
                                : 'bg-slate border-slate-muted/40 text-slate-muted hover:text-white hover:border-blue-trust/60'
                        }`}
                        onclick={() => (activeTab = tab.id)}
                    >
                        <span class="font-semibold">{tab.label}</span>
                        <span class="ml-2 text-xs opacity-80">{tabCounts[tab.id] ?? 0}</span>
                    </button>
                {/each}
            </div>

            {#if visibleTasks.length === 0}
                <div class="bg-navy p-8 rounded-lg border border-slate-muted/20 text-center">
                    <p class="text-slate-muted">{emptyTabText[activeTab]}</p>
                </div>
            {:else}
                <div class="grid gap-4">
                    {#each visibleTasks as task}
                    <div class="bg-navy p-6 rounded-lg border border-slate-muted/20 hover:border-blue-trust/30 transition-all group relative overflow-hidden">
                        <div class="absolute top-0 right-0 p-4">
                            <span class={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wide ${statusPillClass(task.status)}`}>
                                {task.status?.replace('_', ' ')}
                            </span>
                        </div>

                        <div class="pr-12">
                            <h3 class="text-lg font-bold text-white mb-2">{task.title}</h3>
                            <p class="text-slate-light text-sm mb-4 max-w-2xl">{task.description}</p>
                            {#if task.materials && task.materials.length > 0}
                                <div class="bg-slate/40 border border-slate-muted/20 rounded-lg p-3 mb-4">
                                    <p class="text-xs uppercase text-slate-muted tracking-wide flex items-center gap-1 mb-2">
                                        <Paperclip class="w-3 h-3" /> Task Materials
                                    </p>
                                    <div class="space-y-2">
                                        {#each task.materials as material}
                                            <a
                                                href={`/portal/task-files/${encodeURIComponent(material.path)}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                class="flex items-center justify-between gap-3 px-3 py-2 rounded border border-slate-muted/20 text-sm text-slate-light hover:border-blue-trust/50 hover:text-white transition-colors"
                                            >
                                                <div class="flex items-center gap-2">
                                                    <FileText class="w-4 h-4 text-blue-trust" />
                                                    <span>{material.name}</span>
                                                </div>
                                                <span class="text-xs text-slate-muted">
                                                    {fileSizeDisplay(material.size)}
                                                </span>
                                            </a>
                                        {/each}
                                    </div>
                                </div>
                            {/if}
                            {#if task.review_comment}
                                <div class="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
                                    <p class="text-xs uppercase text-red-300 tracking-wide mb-1">
                                        Requested changes
                                    </p>
                                    <p class="text-sm text-red-100">{task.review_comment}</p>
                                </div>
                            {/if}
                            {#if (!editingTaskIds[task.id]) && (task.submission_comment || (task.submission_files && task.submission_files.length > 0))}
                                <div class="bg-slate/40 border border-slate-muted/20 rounded-lg p-3 mb-4">
                                    <p class="text-xs uppercase text-slate-muted tracking-wide mb-2">
                                        Previous Submission
                                    </p>
                                    {#if task.submission_comment}
                                        <p class="text-sm text-slate-light bg-slate/50 border border-slate-muted/20 rounded px-3 py-2 mb-2">
                                            {task.submission_comment}
                                        </p>
                                    {/if}
                                    {#if task.submission_files && task.submission_files.length > 0}
                                        <div class="space-y-2">
                                            {#each task.submission_files as material}
                                                <a
                                                    href={`/portal/task-results/${encodeURIComponent(material.path)}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    class="flex items-center justify-between gap-3 px-3 py-2 rounded border border-slate-muted/20 text-sm text-slate-light hover:border-blue-trust/50 hover:text-white transition-colors"
                                                >
                                                    <div class="flex items-center gap-2">
                                                        <FileText class="w-4 h-4 text-blue-trust" />
                                                        <span>{material.name}</span>
                                                    </div>
                                                    <span class="text-xs text-slate-muted">
                                                        {fileSizeDisplay(material.size)}
                                                    </span>
                                                </a>
                                            {/each}
                                        </div>
                                    {/if}
                                </div>
                            {/if}
                            {#if task.status === 'in_progress' || task.status === 'denied' || editingTaskIds[task.id]}
                                <div class="bg-slate/40 border border-slate-muted/20 rounded-lg p-3 mb-4 space-y-3">
                                    <div>
                                        <label class="text-xs uppercase text-slate-muted tracking-wide mb-1 block" for={`submission-notes-${task.id}`}>
                                            Submission Notes
                                        </label>
                                        <textarea
                                            id={`submission-notes-${task.id}`}
                                            rows="3"
                                            class="w-full bg-slate border border-slate-muted/30 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-trust"
                                            placeholder="Describe what you completed or any blockers."
                                            value={getSubmissionDraft(task.id).comment}
                                            oninput={(event) => updateSubmissionComment(task.id, (event.currentTarget as HTMLTextAreaElement).value)}
                                        ></textarea>
                                    </div>
                                    <div>
                                        <div class="flex items-center justify-between mb-2 text-xs uppercase text-slate-muted tracking-wide">
                                            <span>Upload Deliverables</span>
                                            <span>PDF, ZIP, media</span>
                                        </div>
                                        <input
                                            id={`result-files-${task.id}`}
                                            type="file"
                                            multiple
                                            class="hidden"
                                            onchange={(event) => addSubmissionFiles(task.id, (event.currentTarget as HTMLInputElement).files ?? [])}
                                        />
                                        <label
                                            for={`result-files-${task.id}`}
                                            class="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-muted/30 rounded text-sm text-slate-muted hover:border-blue-trust/40 hover:text-white hover:bg-slate-muted/10 transition-colors cursor-pointer"
                                        >
                                            <Upload class="w-4 h-4" />
                                            Add files
                                        </label>
                                        {#if getSubmissionDraft(task.id).existingFiles.length > 0}
                                            <ul class="mt-3 space-y-2 mb-2">
                                                {#each getSubmissionDraft(task.id).existingFiles as entry}
                                                    <li class="flex items-center justify-between bg-slate/40 border border-slate-muted/20 rounded px-3 py-2">
                                                        <div class="flex items-center gap-3">
                                                            <div class="p-1 bg-purple-500/10 rounded">
                                                                <FileText class="w-4 h-4 text-purple-300" />
                                                            </div>
                                                            <div>
                                                                <p class="text-sm text-white leading-tight">{entry.name}</p>
                                                                <p class="text-xs text-slate-muted">{fileSizeDisplay(entry.size)}</p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            class="text-slate-muted hover:text-white transition-colors p-1"
                                                            onclick={() => removeExistingFile(task.id, entry.path)}
                                                            aria-label="Remove existing file"
                                                        >
                                                            <Trash2 class="w-4 h-4" />
                                                        </button>
                                                    </li>
                                                {/each}
                                            </ul>
                                        {/if}
                                        {#if getSubmissionDraft(task.id).files.length > 0}
                                            <ul class="mt-3 space-y-2">
                                                {#each getSubmissionDraft(task.id).files as entry}
                                                    <li class="flex items-center justify-between bg-slate/40 border border-slate-muted/20 rounded px-3 py-2">
                                                        <div class="flex items-center gap-3">
                                                             <div class="p-1 bg-blue-trust/10 rounded">
                                                                <FileText class="w-4 h-4 text-blue-trust" />
                                                            </div>
                                                            <div>
                                                                <p class="text-sm text-white leading-tight">{entry.file.name}</p>
                                                                <p class="text-xs text-slate-muted">{fileSizeDisplay(entry.file.size)}</p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            class="text-slate-muted hover:text-white transition-colors p-1"
                                                            onclick={() => removeSubmissionFile(task.id, entry.id)}
                                                            aria-label="Remove file"
                                                        >
                                                            <Trash2 class="w-4 h-4" />
                                                        </button>
                                                    </li>
                                                {/each}
                                            </ul>
                                        {/if}
                                        {#if getSubmissionDraft(task.id).files.length === 0 && getSubmissionDraft(task.id).existingFiles.length === 0}
                                            <p class="text-xs text-slate-muted mt-2">No files attached yet.</p>
                                        {/if}
                                    </div>
                                </div>
                            {/if}
                        </div>

                        <div class="flex items-center justify-between pt-4 border-t border-slate-muted/10">
                            <div class="flex items-center gap-4 text-sm">
                                <span class="flex items-center text-green-400 font-medium">
                                    <DollarSign class="w-4 h-4 mr-1" />
                                    {task.reward_display}
                                </span>
                                <span class="flex items-center text-slate-muted">
                                    <Clock class="w-4 h-4 mr-1.5" />
                                    {task.deadline_display}
                                </span>
                            </div>
                            
                            {#if !task.assigned_to && task.status === 'pending'}
                                <button
                                    class="btn-primary text-sm px-4 py-1.5 disabled:opacity-60"
                                    disabled={actionPending(task.id, 'claim')}
                                    onclick={() => updateTaskStatus(task.id, 'claim')}
                                >
                                    {actionPending(task.id, 'claim') ? 'Claiming...' : 'Take Task'}
                                </button>
                            {:else if task.status === 'pending' && task.assigned_to}
                                <button
                                    class="btn-primary text-sm px-4 py-1.5 disabled:opacity-60"
                                    disabled={actionPending(task.id, 'in_progress')}
                                    onclick={() => updateTaskStatus(task.id, 'in_progress')}
                                >
                                    {actionPending(task.id, 'in_progress') ? 'Starting...' : 'Start Task'}
                                </button>
                            {:else if task.status === 'in_progress'}
                                <button
                                    class="bg-blue-trust text-white text-sm px-4 py-1.5 rounded font-medium hover:bg-blue-600 transition-colors disabled:opacity-60"
                                    disabled={actionPending(task.id, 'submitted')}
                                    onclick={() => updateTaskStatus(task.id, 'submitted')}
                                >
                                    {actionPending(task.id, 'submitted') ? 'Submitting...' : 'Submit for Review'}
                                </button>
                            {:else if task.status === 'submitted'}
                                {#if editingTaskIds[task.id]}
                                    <div class="flex gap-2">
                                        <button
                                            class="text-slate-muted text-sm hover:text-white px-3"
                                            onclick={() => toggleEditTask(task.id, null, null)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            class="bg-blue-trust text-white text-sm px-4 py-1.5 rounded font-medium hover:bg-blue-600 transition-colors disabled:opacity-60"
                                            disabled={actionPending(task.id, 'submitted')}
                                            onclick={async () => {
                                                const success = await updateTaskStatus(task.id, 'submitted');
                                                if (success) {
                                                    toggleEditTask(task.id, null, null);
                                                }
                                            }}
                                        >
                                            {actionPending(task.id, 'submitted') ? 'Updating...' : 'Update Submission'}
                                        </button>
                                    </div>
                                {:else}
                                    <div class="flex items-center gap-3">
                                        <span class="text-purple-300 text-sm font-medium">Awaiting review</span>
                                        <button
                                            class="text-xs border border-purple-500/30 text-purple-300 px-2 py-1 rounded hover:bg-purple-500/10 transition-colors"
                                            onclick={() => toggleEditTask(task.id, task.submission_comment, task.submission_files)}
                                        >
                                            Edit
                                        </button>
                                    </div>
                                {/if}
                            {:else if task.status === 'denied'}
                                <button
                                    class="bg-red-500/20 border border-red-500/40 text-red-200 text-sm px-4 py-1.5 rounded font-medium hover:bg-red-500/30 transition-colors disabled:opacity-60"
                                    disabled={actionPending(task.id, 'in_progress')}
                                    onclick={() => updateTaskStatus(task.id, 'in_progress')}
                                >
                                    {actionPending(task.id, 'in_progress') ? 'Reopening...' : 'Resume Work'}
                                </button>
                            {:else if task.status === 'accepted' || task.status === 'completed'}
                                <span class="text-green-400 text-sm font-semibold">Approved</span>
                            {:else}
                                <span class="text-slate-muted text-sm italic">No actions available</span>
                            {/if}
                        </div>
                    </div>
                    {/each}
                </div>
            {/if}
        {/if}
    </div>
    
    <!-- Guidelines Warning -->
    <div class="bg-yellow-500/5 border border-yellow-500/20 p-4 rounded-lg flex items-start">
        <AlertCircle class="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5 mr-3" />
        <div class="text-sm">
            <h4 class="font-bold text-yellow-500 mb-1">Quality Protocol Reminder</h4>
            <p class="text-slate-muted">
                Your accuracy score is currently <strong>98.5%</strong>. Maintaining a score above 95% is required to access higher-paying tiers. 
                Please review the <a href="/guidelines" class="underline hover:text-white">Validation Guidelines</a> before starting new batches.
            </p>
        </div>
    </div>
</div>
