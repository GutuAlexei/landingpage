<script lang="ts">
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { FileText, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-svelte';

	let applications = $state<any[]>([]);
	let loading = $state(true);
    
    let { data } = $props();
	onMount(async () => {
		if (data.session) {
			const { data: dbData, error } = await supabase
				.from('job_applications')
				.select('*')
				.eq('email', data.session.user.email)
				.order('created_at', { ascending: false });
			
			if (dbData) applications = dbData;
		}
		loading = false;
	});

	function getStatusColor(status: string) {
		switch (status) {
			case 'new': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
			case 'reviewed': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
			case 'contacted': return 'text-green-400 bg-green-400/10 border-green-400/20';
			case 'rejected': return 'text-red-400 bg-red-400/10 border-red-400/20';
			default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="heading-md text-white">Application Status</h1>
			<p class="text-slate-muted">Track your progress with SolidusGrid</p>
		</div>
        <a href="/careers" class="text-sm text-blue-trust hover:underline">View open roles</a>
	</div>

	{#if loading}
		<div class="py-12 flex justify-center">
			<Loader2 class="w-8 h-8 text-blue-trust animate-spin" />
		</div>
	{:else if applications.length === 0}
		<div class="bg-navy p-8 rounded-lg border border-slate-muted/20 text-center">
			<FileText class="w-12 h-12 text-slate-muted mx-auto mb-4" />
			<h3 class="text-xl font-bold text-white mb-2">No Applications Found</h3>
			<p class="text-slate-muted mb-6">
                We couldn't find any applications associated with <span class="text-white">{data.session?.user.email}</span>.
            </p>
			<a href="/careers" class="btn-primary inline-block">Browse Careers</a>
		</div>
	{:else}
		<div class="grid gap-4">
			{#each applications as app}
				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20 hover:border-blue-trust/30 transition-all">
					<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
						<div>
							<h3 class="text-lg font-bold text-white mb-1">{app.job_title}</h3>
							<div class="flex items-center text-sm text-slate-muted">
								<Clock class="w-4 h-4 mr-1.5" />
								<span>Applied on {new Date(app.created_at).toLocaleDateString()}</span>
							</div>
						</div>
						
						<div class="flex items-center gap-4">
                            <!-- Status Badge -->
							<div class={`px-4 py-1.5 rounded-full text-sm font-medium border ${getStatusColor(app.status)} capitalize flex items-center`}>
                                {#if app.status === 'contacted'}
                                    <CheckCircle class="w-4 h-4 mr-2" />
                                {:else if app.status === 'rejected'}
                                    <XCircle class="w-4 h-4 mr-2" />
                                {:else}
                                    <div class="w-2 h-2 rounded-full bg-current mr-2 animate-pulse"></div>
                                {/if}
								{app.status}
							</div>
                            <a
                                href={`/portal/resume/${encodeURIComponent(app.resume_url)}`}
                                target="_blank"
                                rel="noreferrer"
                                class="text-sm text-slate-muted hover:text-white underline"
                            >
                                View Resume
                            </a>
						</div>
					</div>
                    
                    {#if app.status === 'new'}
                        <div class="mt-4 pt-4 border-t border-slate-muted/10 text-sm text-slate-light">
                            <p>We have received your application. Our recruitment team usually reviews applications within 48-72 hours.</p>
                        </div>
                    {:else if app.status === 'contacted'}
                         <div class="mt-4 pt-4 border-t border-slate-muted/10 text-sm text-green-400/80">
                            <p>Great news! We'd like to move forward. Please check your email inbox for an interview invitation.</p>
                        </div>
                    {/if}
				</div>
			{/each}
		</div>
	{/if}
</div>
