<script lang="ts">
	import { onMount } from 'svelte';
	import { CheckSquare, DollarSign, Clock, AlertCircle } from 'lucide-svelte';

	let tasks = $state<any[]>([]);
	let loading = $state(true);
	let totalBalance = $state('0.00');
	let errorMessage = $state('');

	onMount(async () => {
		loading = true;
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
			loading = false;
		}
	});
</script>

<div class="space-y-8">
    <!-- Header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="heading-md text-white text-green-400">Worker Workspace</h1>
			<p class="text-slate-muted">Level 1 Clearance • <span class="text-white">Active</span></p>
		</div>
        <div class="bg-navy-light px-4 py-2 rounded-lg border border-green-500/20 flex flex-col items-end">
            <span class="text-xs text-slate-muted uppercase tracking-wider">Current Balance</span>
            <span class="text-xl font-bold text-green-400 flex items-center">
                <DollarSign class="w-4 h-4 mr-0.5" />
                {totalBalance}
            </span>
        </div>
	</div>

    <!-- Active Tasks -->
    <div>
        <h2 class="text-lg font-semibold text-white mb-4 flex items-center">
            <CheckSquare class="w-5 h-5 mr-2 text-blue-trust" />
            Available Tasks
        </h2>
        
        {#if loading}
            <div class="bg-navy p-8 rounded-lg border border-slate-muted/20 flex justify-center">
                <span class="text-slate-muted text-sm">Loading your tasks...</span>
            </div>
        {:else if errorMessage}
            <div class="bg-red-900/30 border border-red-500/40 text-red-200 text-sm p-4 rounded-lg">
                {errorMessage}
            </div>
        {:else if tasks.length === 0}
            <div class="bg-navy p-8 rounded-lg border border-slate-muted/20 text-center">
                <p class="text-slate-muted">No tasks assigned yet. Check back soon.</p>
            </div>
        {:else}
            <div class="grid gap-4">
                {#each tasks as task}
                    <div class="bg-navy p-6 rounded-lg border border-slate-muted/20 hover:border-blue-trust/30 transition-all group relative overflow-hidden">
                        <div class="absolute top-0 right-0 p-4">
                            <span class={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wide ${
                                task.status === 'completed' ? 'bg-green-500/10 text-green-400' : 
                                task.status === 'in_progress' ? 'bg-blue-500/10 text-blue-trust' : 
                                'bg-slate-700/50 text-slate-muted'
                            }`}>
                                {task.status?.replace('_', ' ')}
                            </span>
                        </div>

                        <div class="pr-12">
                            <h3 class="text-lg font-bold text-white mb-2">{task.title}</h3>
                            <p class="text-slate-light text-sm mb-4 max-w-2xl">{task.description}</p>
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
                            
                            {#if task.status === 'pending'}
                                <button class="btn-primary text-sm px-4 py-1.5">Start Task</button>
                            {:else if task.status === 'in_progress'}
                                <button class="bg-blue-trust text-white text-sm px-4 py-1.5 rounded font-medium hover:bg-blue-600 transition-colors">Resume</button>
                            {:else}
                                <span class="text-slate-muted text-sm italic">Archived</span>
                            {/if}
                        </div>
                    </div>
                {/each}
            </div>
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
