<script lang="ts">
	import { ExternalLink, ShieldCheck, ListChecks, BadgeDollarSign } from 'lucide-svelte';
</script>

<svelte:head>
	<title>Careers | SolidusGrid</title>
	<meta
		name="description"
		content="Explore careers with SolidusGrid. Roles and applications are hosted in SolidusGrid OS."
	/>
</svelte:head>

<section class="section-dark py-20 min-h-screen">
	<div class="container-base">
		<div class="max-w-5xl mx-auto text-center">
			<p class="text-xs uppercase tracking-[0.35em] text-blue-trust font-mono">Careers</p>
			<h1 class="heading-lg text-white mb-4">Join SolidusGrid</h1>
			<p class="text-xl text-slate-muted mb-8">
				Open roles and applications live in SolidusGrid OS.
			</p>
			<a
				href="https://os.solidusgrid.com/careers/solidusgrid"
				class="btn-primary inline-flex items-center gap-2"
				target="_blank"
				rel="noreferrer"
			>
				View Careers in OS
				<ExternalLink class="w-4 h-4" />
			</a>
			<p class="text-base text-slate-muted mt-6 max-w-3xl mx-auto">
				Forget messy email chains and spreadsheets. At SolidusGrid, you work inside our proprietary
				Solidus OS. You claim tasks, submit work, and get verified—all in one streamlined dashboard.
			</p>

			<div class="mt-12 grid gap-6 md:grid-cols-3 text-left">
				<div class="bg-navy/60 border border-slate-muted/20 rounded-xl p-6">
					<div class="flex items-center gap-3 mb-3 text-blue-trust">
						<ShieldCheck class="w-5 h-5" />
						<span class="text-xs uppercase tracking-widest">Step 1</span>
					</div>
					<h2 class="text-lg font-semibold text-white mb-2">Apply & Verify</h2>
					<p class="text-sm text-slate-muted">
						Submit your resume via our secure portal. We verify your skills once.
					</p>
				</div>
				<div class="bg-navy/60 border border-slate-muted/20 rounded-xl p-6">
					<div class="flex items-center gap-3 mb-3 text-blue-trust">
						<ListChecks class="w-5 h-5" />
						<span class="text-xs uppercase tracking-widest">Step 2</span>
					</div>
					<h2 class="text-lg font-semibold text-white mb-2">Claim Tasks</h2>
					<p class="text-sm text-slate-muted">
						Log in to the OS and pick up tasks from the queue that match your schedule.
					</p>
				</div>
				<div class="bg-navy/60 border border-slate-muted/20 rounded-xl p-6">
					<div class="flex items-center gap-3 mb-3 text-blue-trust">
						<BadgeDollarSign class="w-5 h-5" />
						<span class="text-xs uppercase tracking-widest">Step 3</span>
					</div>
					<h2 class="text-lg font-semibold text-white mb-2">Get Paid</h2>
					<p class="text-sm text-slate-muted">
						Submit your work. Once our Admins verify the quality, your payout is locked.
					</p>
				</div>
			</div>

			<div class="mt-12 relative">
				<img
					src="/worker-dashboard-teaser.svg"
					alt="Solidus OS worker dashboard preview"
					class="w-full rounded-xl border border-slate-muted/20 shadow-xl"
				/>
				<div class="absolute inset-0 flex items-end justify-end p-6 md:p-8 pointer-events-none">
					<div class="bg-navy/80 border border-slate-muted/30 rounded-lg px-4 py-3 text-left">
						<p class="text-xs uppercase tracking-widest text-blue-trust">Solidus OS</p>
						<p class="text-sm text-white font-semibold">Worker Dashboard Preview</p>
						<p class="text-xs text-slate-muted">Tasks, reviews, and payouts in one view.</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
