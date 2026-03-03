<script lang="ts">
	import '../app.css';

	export let error: { message?: string; stack?: string; reference?: string } | undefined;
	export let status: number;

	const description =
		error?.message ||
		'Something unexpected happened while rendering this page. Please try again in a moment.';
</script>

<div class="min-h-screen bg-slate flex flex-col items-center justify-center text-center px-6">
	<div class="max-w-xl">
		<p class="text-sm uppercase tracking-[0.25em] text-slate-muted mb-3">System Fault</p>
		<h1 class="text-5xl font-bold text-white mb-4">{status}</h1>
		<p class="text-slate-light mb-6 leading-relaxed">{description}</p>

		{#if error?.reference}
			<p class="text-xs text-slate-muted mb-4">
				Error Reference: <span class="font-mono text-white">{error.reference}</span>
			</p>
		{/if}

		<div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
			<a href="/" class="btn-primary px-6 py-3 text-base" sveltekit:prefetch>Return Home</a>
			<button type="button" on:click={() => location.reload()} class="btn-secondary px-6 py-3 text-base">
				Reload
			</button>
		</div>

		{#if import.meta.env.DEV && error?.stack}
			<pre class="mt-8 text-left text-xs text-red-300/80 bg-navy rounded-lg p-4 overflow-x-auto border border-red-400/20">
{error.stack}
			</pre>
		{/if}
	</div>
</div>
