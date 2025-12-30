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
		<p class="text-slate-muted text-lg">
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
			<p class="text-slate-muted">
				Strategic alliances, regulated industry deployments, and procurement requests are handled by
				our business operations pod.
			</p>
			<ul class="text-sm space-y-1 text-slate-light">
				<li>SolidusGrid Ltd.</li>
				<li>London · Remote-first · GMT</li>
			</ul>
			<a
				href="mailto:operations@solidusgrid.com"
				class="inline-flex items-center gap-2 text-blue-trust hover:text-blue-300 font-medium"
			>
				operations@solidusgrid.com
			</a>
		</div>

		<div class="bg-navy rounded-xl border border-slate-muted/20 p-8 space-y-4">
			<div class="flex items-center gap-3 text-green-400">
				<PhoneCall class="w-5 h-5" />
				<span class="font-semibold tracking-wide uppercase text-xs">Operations Hotline</span>
			</div>
			<h2 class="heading-md text-white">24/7 Workforce Desk</h2>
			<p class="text-slate-muted">
				Current clients receive priority routing for live escalations, throughput changes, and
				security notifications.
			</p>
			<ul class="text-sm space-y-1 text-slate-light">
				<li>+44 (0)20 1234 5678</li>
				<li>Signal / WhatsApp On-Duty Coordinators</li>
			</ul>
			<a
				href="mailto:operations@solidusgrid.com"
				class="inline-flex items-center gap-2 text-blue-trust hover:text-blue-300 font-medium"
			>
				operations@solidusgrid.com
			</a>
		</div>
	</div>
</section>

<section class="bg-navy py-16">
	<div class="container-base max-w-5xl mx-auto grid gap-8 md:grid-cols-3 text-sm text-slate-light">
		<div class="space-y-2">
			<h3 class="text-white font-semibold text-base">Trust & Safety</h3>
			<p>Security questionnaires and vendor due diligence.</p>
			<a href="mailto:operations@solidusgrid.com" class="text-blue-trust hover:text-blue-300">operations@solidusgrid.com</a>
		</div>
		<div class="space-y-2">
			<h3 class="text-white font-semibold text-base">Careers</h3>
			<p>Questions about specialist cohorts or job applications.</p>
			<a href="mailto:careers@solidusgrid.com" class="text-blue-trust hover:text-blue-300">careers@solidusgrid.com</a>
		</div>
		<div class="space-y-2">
			<h3 class="text-white font-semibold text-base">Media & Press</h3>
			<p>Briefings, speaking requests, and analyst research.</p>
			<a href="mailto:operations@solidusgrid.com" class="text-blue-trust hover:text-blue-300">operations@solidusgrid.com</a>
		</div>
	</div>
</section>
