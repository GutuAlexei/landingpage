<script lang="ts">
	import { Database, Shield, TrendingUp, Brain } from 'lucide-svelte';
</script>

<svelte:head>
	<title>Infrastructure Services | SolidusGrid</title>
	<meta name="description" content="Enterprise human-in-the-loop infrastructure for commercial data validation, trust & safety, digital asset operations, and RLHF data annotation." />
</svelte:head>

<!-- Hero Section -->
<section class="section-dark py-16 md:py-24">
	<div class="container-base">
		<div class="max-w-3xl">
			<h1 class="heading-xl text-white mb-6">Infrastructure Services</h1>
			<p class="text-xl text-slate-muted leading-relaxed">
				Purpose-built human verification infrastructure for data-intensive enterprises. Deploy scalable workforce capacity across validation, moderation, and annotation workflows.
			</p>
		</div>
	</div>
</section>

<!-- Services Grid -->
<section class="section-light py-20">
	<div class="container-base">
		<div class="space-y-16">
			<!-- Service 1: Commercial Data Validation -->
			<div id="validation" class="grid md:grid-cols-2 gap-12 items-start">
				<div>
					<div class="flex items-center mb-4">
						<div class="w-14 h-14 bg-navy rounded-lg flex items-center justify-center mr-4">
							<Database class="w-7 h-7 text-white" />
						</div>
						<h2 class="heading-md text-navy">Commercial Data Validation</h2>
					</div>
					<p class="text-lg text-slate-light mb-6 leading-relaxed">
						We use proprietary multi-step verification frameworks to eliminate data decay and ensure hygiene at scale. Our protocols validate lead qualification and contact enrichment flows into your CRM.
					</p>
					<div class="bg-slate/5 rounded-lg p-6 border border-slate-muted/20">
						<h3 class="font-semibold text-navy mb-3">Typical Use Cases</h3>
						<ul class="space-y-2 text-slate-light">
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>B2B lead verification and enrichment</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Company and contact database validation</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Duplicate detection and data normalization</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Real-time data quality monitoring</span>
							</li>
						</ul>
					</div>
				</div>
				<div class="bg-navy rounded-lg p-8 text-white">
					<h3 class="text-2xl font-bold mb-6">Service Specifications</h3>
					<div class="space-y-4">
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Throughput</div>
							<div class="text-xl font-semibold">50K-500K records/day</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Accuracy SLA</div>
							<div class="text-xl font-semibold">≥99.5%</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Turnaround Time</div>
							<div class="text-xl font-semibold">4-24 hours</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Data Residency</div>
							<div class="text-xl font-semibold">UK/EU/US options</div>
						</div>
					</div>
				</div>
			</div>

			<div class="border-t border-slate-muted/20"></div>

			<!-- Service 2: Trust & Safety Infrastructure -->
			<div id="trust" class="grid md:grid-cols-2 gap-12 items-start">
				<div>
					<div class="flex items-center mb-4">
						<div class="w-14 h-14 bg-navy rounded-lg flex items-center justify-center mr-4">
							<Shield class="w-7 h-7 text-white" />
						</div>
						<h2 class="heading-md text-navy">Trust & Safety Architecture</h2>
					</div>
					<p class="text-lg text-slate-light mb-6 leading-relaxed">
						We deploy architected safety workflows to enforce community guidelines. Our systems detect harmful content and maintain brand safety through rigorous human-in-the-loop verification chains.
					</p>
					<div class="bg-slate/5 rounded-lg p-6 border border-slate-muted/20">
						<h3 class="font-semibold text-navy mb-3">Typical Use Cases</h3>
						<ul class="space-y-2 text-slate-light">
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>User-generated content moderation</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Brand safety and ad verification</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Compliance monitoring (CSAM, hate speech)</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Escalation and incident response</span>
							</li>
						</ul>
					</div>
				</div>
				<div class="bg-navy rounded-lg p-8 text-white">
					<h3 class="text-2xl font-bold mb-6">Service Specifications</h3>
					<div class="space-y-4">
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Coverage</div>
							<div class="text-xl font-semibold">24/7/365</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Response Time</div>
							<div class="text-xl font-semibold">&lt;60 seconds (avg)</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Languages Supported</div>
							<div class="text-xl font-semibold">25+ major languages</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Wellbeing Protocol</div>
							<div class="text-xl font-semibold">ISO 45001 aligned</div>
						</div>
					</div>
				</div>
			</div>

			<div class="border-t border-slate-muted/20"></div>

			<!-- Service 3: Digital Asset Operations -->
			<div id="digital" class="grid md:grid-cols-2 gap-12 items-start">
				<div>
					<div class="flex items-center mb-4">
						<div class="w-14 h-14 bg-navy rounded-lg flex items-center justify-center mr-4">
							<TrendingUp class="w-7 h-7 text-white" />
						</div>
						<h2 class="heading-md text-navy">Digital Asset Operations</h2>
					</div>
					<p class="text-lg text-slate-light mb-6 leading-relaxed">
						Specialized workforce infrastructure for virtual economies, gaming platforms, and digital marketplaces. Human validation where automation fails due to edge cases and fraud vectors.
					</p>
					<div class="bg-slate/5 rounded-lg p-6 border border-slate-muted/20">
						<h3 class="font-semibold text-navy mb-3">Typical Use Cases</h3>
						<ul class="space-y-2 text-slate-light">
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>In-game item and currency verification</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>NFT and digital asset authentication</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Player behavior and anti-cheat review</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Account recovery and dispute resolution</span>
							</li>
						</ul>
					</div>
				</div>
				<div class="bg-navy rounded-lg p-8 text-white">
					<h3 class="text-2xl font-bold mb-6">Service Specifications</h3>
					<div class="space-y-4">
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Transaction Volume</div>
							<div class="text-xl font-semibold">1M+ reviews/month</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Fraud Detection Rate</div>
							<div class="text-xl font-semibold">&gt;98%</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Specialist Training</div>
							<div class="text-xl font-semibold">Platform-specific certs</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Escalation SLA</div>
							<div class="text-xl font-semibold">&lt;15 minutes</div>
						</div>
					</div>
				</div>
			</div>

			<div class="border-t border-slate-muted/20"></div>

			<!-- Service 4: RLHF & Data Annotation -->
			<div id="ai" class="grid md:grid-cols-2 gap-12 items-start">
				<div>
					<div class="flex items-center mb-4">
						<div class="w-14 h-14 bg-navy rounded-lg flex items-center justify-center mr-4">
							<Brain class="w-7 h-7 text-white" />
						</div>
						<h2 class="heading-md text-navy">RLHF & Data Annotation</h2>
					</div>
					<p class="text-lg text-slate-light mb-6 leading-relaxed">
						Human feedback infrastructure for AI training pipelines. Expert annotators provide reinforcement learning signals, preference rankings, and high-quality labeled datasets for foundation models.
					</p>
					<div class="bg-slate/5 rounded-lg p-6 border border-slate-muted/20">
						<h3 class="font-semibold text-navy mb-3">Typical Use Cases</h3>
						<ul class="space-y-2 text-slate-light">
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>LLM response ranking and preference tuning</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Computer vision annotation (objects, segmentation)</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>NLP data labeling (NER, sentiment, classification)</span>
							</li>
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
								<span>Red-teaming and adversarial testing</span>
							</li>
						</ul>
					</div>
				</div>
				<div class="bg-navy rounded-lg p-8 text-white">
					<h3 class="text-2xl font-bold mb-6">Service Specifications</h3>
					<div class="space-y-4">
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Annotator Pool</div>
							<div class="text-xl font-semibold">5,000+ certified experts</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Inter-Annotator Agreement</div>
							<div class="text-xl font-semibold">&gt;95% (Fleiss' κ)</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Domain Expertise</div>
							<div class="text-xl font-semibold">Medical, Legal, Finance+</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Data Security</div>
							<div class="text-xl font-semibold">SOC 2 Type II</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- CTA Section -->
<section class="section-dark py-20">
	<div class="container-base">
		<div class="max-w-3xl mx-auto text-center">
			<h2 class="heading-lg text-white mb-6">Discuss Your Infrastructure Requirements</h2>
			<p class="text-xl text-slate-muted mb-8">
				Our infrastructure architects will map your workflow to the appropriate service tier and provide detailed costings.
			</p>
			<a href="/#consultation" class="btn-primary text-lg px-8 py-3">
				Request Technical Consultation
			</a>
		</div>
	</div>
</section>
