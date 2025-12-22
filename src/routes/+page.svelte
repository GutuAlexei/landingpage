<script lang="ts">
	import { Shield, Zap, CheckCircle } from 'lucide-svelte';
</script>

<svelte:head>
	<title>SolidusGrid | Managed Human Infrastructure for the Data-First Economy</title>
	<meta name="description" content="We deploy scalable, verified workforce teams to validate data and secure digital assets. 99.9% Accuracy Protocols." />
</svelte:head>

<!-- Hero Section -->
<section class="section-dark py-20 md:py-32">
	<div class="container-base">
		<div class="max-w-4xl mx-auto text-center">
			<h1 class="heading-xl text-white mb-6">
				Scalable Human Infrastructure<br />for the Data-First Economy
			</h1>
			<p class="text-xl md:text-2xl text-slate-muted mb-10 max-w-3xl mx-auto leading-relaxed">
				We deploy scalable, verified workforce teams to validate data and secure digital assets.<br />

				<span class="text-green-400 font-mono text-sm uppercase tracking-wider block mt-4">
					<span class="inline-block w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></span>
					System Status: Operational Capacity: High Availability
				</span>
			</p>
			<div class="flex flex-col sm:flex-row gap-4 justify-center">
				<button class="btn-primary text-lg px-8 py-3">Request Infrastructure</button>
				<button class="btn-secondary text-lg px-8 py-3">View Case Studies</button>
			</div>
		</div>
	</div>
</section>

<!-- Trust Strip -->
<section class="bg-slate py-12">
	<div class="container-base">
		<p class="text-center text-slate-muted mb-8 text-sm uppercase tracking-wider font-medium">
			Trusted by Leading Organizations
		</p>
		<div class="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60">
			{#each ['NEXUS', 'VERTEX', 'STRATUM', 'MERIDIAN'] as company}
				<div class="flex items-center justify-center">
					<div class="text-white text-2xl font-bold tracking-wider opacity-70 hover:opacity-100 transition-opacity">
						{company}
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- Value Grid -->
<section class="section-light py-20">
	<div class="container-base">
		<div class="text-center mb-16">
			<h2 class="heading-lg text-navy mb-4">Enterprise-Grade Human Infrastructure</h2>
			<p class="text-xl text-slate-light max-w-2xl mx-auto">
				Deploy managed workforce capacity where automated systems cannot meet your accuracy, compliance, and security requirements.
			</p>
		</div>

		<div class="grid md:grid-cols-3 gap-8">
			<!-- Card 1: Sovereign Environments -->
			<div class="card group">
				<div class="mb-4">
					<div class="w-12 h-12 bg-navy rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-trust transition-colors">
						<Shield class="w-6 h-6 text-white" />
					</div>
					<h3 class="heading-sm text-navy mb-3">Sovereign Environments</h3>
				</div>
				<p class="text-slate-light leading-relaxed mb-4">
					Geographically-bound teams operating within your jurisdiction. Full data residency compliance for regulated industries.
				</p>
				<ul class="space-y-2 text-sm text-slate-light">
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>UK & EU-based workforce pools</span>
					</li>
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>GDPR-compliant by design</span>
					</li>
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>Air-gapped processing options</span>
					</li>
				</ul>
			</div>

			<!-- Card 2: Elastic Workforce -->
			<div class="card group">
				<div class="mb-4">
					<div class="w-12 h-12 bg-navy rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-trust transition-colors">
						<Zap class="w-6 h-6 text-white" />
					</div>
					<h3 class="heading-sm text-navy mb-3">Elastic Workforce</h3>
				</div>
				<p class="text-slate-light leading-relaxed mb-4">
					Scale human capacity on-demand. From 10 to 10,000 verified operators, deployed within 48 hours.
				</p>
				<ul class="space-y-2 text-sm text-slate-light">
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>Real-time capacity adjustment</span>
					</li>
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>Pre-vetted talent pools</span>
					</li>
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>Multi-shift coverage (24/7/365)</span>
					</li>
				</ul>
			</div>

			<!-- Card 3: Zero-Error Validation -->
			<div class="card group">
				<div class="mb-4">
					<div class="w-12 h-12 bg-navy rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-trust transition-colors">
						<CheckCircle class="w-6 h-6 text-white" />
					</div>
					<h3 class="heading-sm text-navy mb-3">Zero-Error Validation</h3>
				</div>
				<p class="text-slate-light leading-relaxed mb-4">
					Triple-verification workflows and continuous quality monitoring. SLA-backed accuracy guarantees for mission-critical data.
				</p>
				<ul class="space-y-2 text-sm text-slate-light">
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>99.9% accuracy protocols</span>
					</li>
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>Multi-layer consensus mechanisms</span>
					</li>
					<li class="flex items-start">
						<CheckCircle class="w-4 h-4 mt-0.5 mr-2 text-blue-trust flex-shrink-0" />
						<span>Real-time quality dashboards</span>
					</li>
				</ul>
			</div>
		</div>
	</div>
</section>

<!-- CTA Section -->
<section class="section-dark py-20">
	<div class="container-base">
		<div class="max-w-3xl mx-auto text-center">
			<h2 class="heading-lg text-white mb-6">Ready to Deploy Human Infrastructure?</h2>
			<p class="text-xl text-slate-muted mb-8">
				Speak with our infrastructure team to discuss your data validation, content moderation, or AI training requirements.
			</p>
			<button class="btn-primary text-lg px-8 py-3">Schedule Consultation</button>
		</div>
	</div>
</section>
