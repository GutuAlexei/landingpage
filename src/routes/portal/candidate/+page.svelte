<script lang="ts">
	import { FileText, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-svelte';

	let applications = $state<any[]>([]);
	let loading = $state(true);

	let { data } = $props();

	$effect(() => {
		applications = data?.applications ?? [];
		loading = false;
	});

	function getStatusColor(status: string) {
		switch (status) {
			case 'new':
				return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
			case 'reviewed':
				return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
			case 'interview_scheduled':
				return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
			case 'contacted':
			case 'accepted':
				return 'text-green-400 bg-green-400/10 border-green-400/20';
			case 'declined':
			case 'rejected':
				return 'text-red-400 bg-red-400/10 border-red-400/20';
			default:
				return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
		}
	}

	const formatInterview = (value: string | null) => {
		if (!value) return null;
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return null;
		return date.toLocaleString();
	};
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
                                {#if app.status === 'contacted' || app.status === 'accepted'}
                                    <CheckCircle class="w-4 h-4 mr-2" />
                                {:else if app.status === 'declined' || app.status === 'rejected'}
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
                    {:else if app.status === 'interview_scheduled'}
                        <div class="mt-4 pt-4 border-t border-slate-muted/10 text-sm text-purple-300/80">
                            <p>Your interview is scheduled for <strong>{formatInterview(app.interview_scheduled_at) ?? 'TBD'}</strong>
                                {#if app.interview_mode} ({app.interview_mode}){/if}.
                            </p>
                            {#if app.decision_notes}
                                <p>{app.decision_notes}</p>
                            {/if}
                        </div>
                    {:else if app.status === 'accepted'}
                        <div class="mt-4 pt-4 border-t border-slate-muted/10 text-sm text-green-400/80 space-y-2">
                            <p>Welcome aboard! You're now part of the worker cohort.</p>
                            {#if app.interview_scheduled_at}
                                <p>
                                    Your first day meeting is scheduled for
                                    <strong>{formatInterview(app.interview_scheduled_at) ?? 'TBD'}</strong>
                                    {#if app.interview_mode} ({app.interview_mode}){/if}.
                                </p>
                            {:else}
                                <p>We'll reach out shortly with your first day meeting details.</p>
                            {/if}
                            {#if app.decision_notes}
                                <p>{app.decision_notes}</p>
                            {/if}
                        </div>
                    {:else if app.status === 'declined'}
                        <div class="mt-4 pt-4 border-t border-slate-muted/10 text-sm text-yellow-400/80">
                            <p>You have declined this opportunity. If this was an error, please reach out to our team.</p>
                        </div>
                    {:else if app.status === 'rejected'}
                        <div class="mt-4 pt-4 border-t border-slate-muted/10 text-sm text-red-400/80">
                            <p>Thank you for taking the time to apply. At this moment we're moving forward with other candidates, but we encourage you to keep an eye on future openings.</p>
                            {#if app.decision_notes}
                                <p>{app.decision_notes}</p>
                            {/if}
                        </div>
                    {/if}
				</div>
			{/each}
		</div>
	{/if}
</div>
