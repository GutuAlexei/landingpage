<script lang="ts">
	import { Shield, Users, Globe2, Award } from 'lucide-svelte';
</script>

<svelte:head>
	<title>Company | SolidusGrid</title>
	<meta
		name="description"
		content="SolidusGrid provides managed human infrastructure for data-intensive enterprises. Learn about our operations, compliance, and approach to workforce deployment."
	/>
</svelte:head>

<!-- Hero Section -->
<section class="section-dark py-16 md:py-24">
	<div class="container-base">
		<div class="max-w-3xl">
			<h1 class="heading-xl text-white mb-6">Company</h1>
			<p class="text-xl text-slate-muted leading-relaxed">
				SolidusGrid delivers managed human verification infrastructure for enterprises that require
				accuracy, compliance, and scale beyond what automation alone can provide.
			</p>
		</div>
	</div>
</section>

<!-- About Section -->
<section class="section-light py-20">
	<div class="container-base">
		<div class="max-w-4xl mx-auto">
			<h2 class="heading-lg text-navy mb-8">Who We Are</h2>
			<div class="prose prose-lg max-w-none text-slate-light space-y-6">
				<p class="leading-relaxed">
					Founded to address the growing gap between automated data processing and human judgment
					requirements, SolidusGrid operates as a trusted infrastructure provider for
					data-intensive organizations.
				</p>
				<p class="leading-relaxed">
					Our distributed workforce model combines rigorous quality protocols with geographic
					flexibility, enabling clients to deploy human verification capacity where and when
					needed—without the overhead of traditional outsourcing arrangements.
				</p>
				<p class="leading-relaxed">
					We serve enterprise clients across financial services, technology platforms, gaming
					infrastructure, and AI development—industries where data accuracy, content safety, and
					regulatory compliance are non-negotiable.
				</p>
			</div>
		</div>
	</div>
</section>

<!-- Values Grid -->
<section class="bg-slate py-20">
	<div class="container-base">
		<h2 class="heading-lg text-white mb-12 text-center">Our Approach</h2>
		<div class="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
			<div class="bg-navy rounded-lg p-8">
				<Shield class="w-10 h-10 text-blue-trust mb-4" />
				<h3 class="text-2xl font-bold text-white mb-3">Security & Compliance First</h3>
				<p class="text-slate-muted leading-relaxed">
					ISO 27001, GDPR, and SOC 2 Type II certified operations. We maintain the security
					posture required by regulated industries and data-sensitive enterprises.
				</p>
			</div>

			<div class="bg-navy rounded-lg p-8">
				<Users class="w-10 h-10 text-blue-trust mb-4" />
				<h3 class="text-2xl font-bold text-white mb-3">Workforce Excellence</h3>
				<p class="text-slate-muted leading-relaxed">
					Continuous training, quality calibration, and performance monitoring ensure consistent
					output across distributed teams. Our operators are infrastructure, not expendable labor.
				</p>
			</div>

			<div class="bg-navy rounded-lg p-8">
				<Globe2 class="w-10 h-10 text-blue-trust mb-4" />
				<h3 class="text-2xl font-bold text-white mb-3">Data Sovereignty</h3>
				<p class="text-slate-muted leading-relaxed">
					Geographically-bound workforce pools ensure data residency compliance. We operate
					separate infrastructure for UK/EU and US client requirements.
				</p>
			</div>

			<div class="bg-navy rounded-lg p-8">
				<Award class="w-10 h-10 text-blue-trust mb-4" />
				<h3 class="text-2xl font-bold text-white mb-3">Quality Protocols</h3>
				<p class="text-slate-muted leading-relaxed">
					Multi-layer verification, consensus mechanisms, and SLA-backed accuracy guarantees. We
					operate under the assumption that errors compound and have downstream costs.
				</p>
			</div>
		</div>
	</div>
</section>

<!-- Leadership Team -->
<section class="section-light py-20">
	<div class="container-base">
		<div class="max-w-4xl mx-auto text-center">
			<h2 class="heading-lg text-navy mb-8">Leadership Team</h2>
			<p class="text-xl text-slate-light mb-12 max-w-2xl mx-auto">
				Our executive team brings experience from consulting, enterprise software, and managed
				services operations.
			</p>
			<p class="text-slate-light">
				For partnership inquiries or enterprise contracts, contact our business development team at
				<a href="mailto:enterprise@solidusgrid.com" class="text-blue-trust hover:underline font-medium">
					enterprise@solidusgrid.com
				</a>
			</p>
		</div>
	</div>
</section>

<!-- CTA Section -->
<section class="section-dark py-20">
	<div class="container-base">
		<div class="max-w-3xl mx-auto text-center">
			<h2 class="heading-lg text-white mb-6">Ready to Deploy Infrastructure?</h2>
			<p class="text-xl text-slate-muted mb-8">
				Discuss your data validation, content moderation, or AI training requirements with our
				technical team.
			</p>
			<button class="btn-primary text-lg px-8 py-3">Request Consultation</button>
		</div>
	</div>
</section>
