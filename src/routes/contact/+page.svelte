<script lang="ts">
	import { Mail, PhoneCall, Building2, CalendarDays } from 'lucide-svelte';
</script>

<svelte:head>
	<title>Contact SolidusGrid | Enterprise Human Infrastructure</title>
	<meta
		name="description"
		content="Reach the SolidusGrid infrastructure team for enterprise partnerships, security inquiries, or custom workforce deployments."
	/>
</svelte:head>

<section class="bg-navy py-20 text-white">
	<div class="container-base max-w-4xl mx-auto space-y-6 text-center">
		<p class="text-xs uppercase tracking-[0.35em] text-blue-trust font-mono">Contact</p>
		<h1 class="heading-lg">Speak with the Infrastructure Team</h1>
		<p class="text-slate-100 text-lg">
			Whether you need AI workforce pods, safety operations, or compliance-ready data validation,
			our operators respond within one business day.
		</p>
		<div class="flex flex-col sm:flex-row gap-4 justify-center">
			<a
				href="mailto:operations@solidusgrid.com"
				class="btn-primary px-8 py-3 flex items-center justify-center gap-2"
			>
				<Mail class="w-4 h-4" />
				Email Operations
			</a>
			<a
				href="/#consultation"
				class="btn-secondary px-8 py-3 flex items-center justify-center gap-2 border border-blue-trust/40 text-blue-trust hover:border-blue-trust"
			>
				<CalendarDays class="w-4 h-4" />
				Schedule Consultation
			</a>
		</div>
	</div>
</section>

<section class="bg-slate py-16">
	<div class="container-base max-w-5xl mx-auto grid gap-8 md:grid-cols-2">
		<div class="bg-navy rounded-xl border border-slate-muted/20 p-8 space-y-4">
			<div class="flex items-center gap-3 text-blue-trust">
				<Building2 class="w-5 h-5" />
				<span class="font-semibold tracking-wide uppercase text-xs">Mission Control</span>
			</div>
			<h2 class="heading-md text-white">Enterprise Engagements</h2>
			<p class="text-slate-100">
				Strategic alliances, regulated industry deployments, and procurement requests are handled by
				our business operations pod.
			</p>
			<ul class="text-sm space-y-1 text-slate-100">
				<li>SolidusGrid Ltd.</li>
				<li>Chişinău · Moldova · GMT+2</li>
			</ul>
			<p class="text-slate-100 text-sm">Reach us with the form linked in the footer for other inquiries.</p>
		</div>

		<div class="bg-navy rounded-xl border border-slate-muted/20 p-8 space-y-4">
			<div class="flex items-center gap-3 text-green-400">
				<PhoneCall class="w-5 h-5" />
				<span class="font-semibold tracking-wide uppercase text-xs">Operations Hotline</span>
			</div>
			<h2 class="heading-md text-white">24/7 Workforce Desk</h2>
			<p class="text-slate-100">
				Current clients receive priority routing for live escalations, throughput changes, and
				security notifications.
			</p>
			<ul class="text-sm space-y-1 text-slate-100">
				<li>+373 79 648 128</li>
			</ul>
			<p class="text-slate-100 text-sm">Use the main email contact or site form for additional guidance.</p>
		</div>
	</div>
</section>

<section class="bg-navy py-16">
	<div class="container-base max-w-5xl mx-auto grid gap-8 md:grid-cols-3 text-sm text-slate-100">
		<div class="space-y-2">
			<h3 class="text-white font-semibold text-base">Trust & Safety</h3>
			<p>Security questionnaires and vendor due diligence.</p>
			<p class="text-slate-100">Send your request via our site form for a faster reply.</p>
		</div>
		<div class="space-y-2">
			<h3 class="text-white font-semibold text-base">Careers</h3>
			<p>Questions about specialist cohorts or job applications.</p>
			<a href="mailto:careers@solidusgrid.com" class="text-blue-trust hover:text-blue-300">careers@solidusgrid.com</a>
		</div>
		<div class="space-y-2">
			<h3 class="text-white font-semibold text-base">Media & Press</h3>
			<p>Briefings, speaking requests, and analyst research.</p>
			<p class="text-slate-100">Please request a meeting through the general contact form.</p>
		</div>
	</div>
</section>
