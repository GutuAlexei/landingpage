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

<!-- Trust Signals -->
<section class="section-light py-12">
	<div class="container-base">
		<div class="grid gap-6 md:grid-cols-3">
			<div class="rounded-lg border border-slate-muted/20 bg-white/60 p-6 backdrop-blur">
				<h3 class="heading-sm text-navy mb-3">Operational Reliability</h3>
				<p class="text-slate-light text-base mb-4">
					Standard playbooks keep our teams aligned during demand shifts and connect reviewers with technologists when escalation is needed.
				</p>
				<ul class="space-y-2 text-slate-muted text-sm">
					<li>Dashboards surface accuracy, latency, and workload balance for daily reviews.</li>
					<li>Dedicated QA engineers guide sampling and regression checks with new workflows.</li>
				</ul>
			</div>
			<div class="rounded-lg border border-slate-muted/20 bg-white/60 p-6 backdrop-blur">
				<h3 class="heading-sm text-navy mb-3">Security & Compliance</h3>
				<p class="text-slate-light text-base mb-4">
					We mirror SOC-aligned controls, offer UK/EU/US data residency, and follow ISO-aligned processes for each engagement.
				</p>
				<ul class="space-y-2 text-slate-muted text-sm">
					<li>Encryption in transit and at rest with tenant isolation per client.</li>
					<li>Independent penetration tests and breach playbooks that are exercised regularly.</li>
				</ul>
			</div>
			<div class="rounded-lg border border-slate-muted/20 bg-white/60 p-6 backdrop-blur">
				<h3 class="heading-sm text-navy mb-3">Human-in-the-Loop Oversight</h3>
				<p class="text-slate-light text-base mb-4">
					Recruitment standards vet each reviewer with role-based assessments, background checks, and wellbeing checks.
				</p>
				<ul class="space-y-2 text-slate-muted text-sm">
					<li>Trained moderators and annotators complete domain-specific certification before production access.</li>
					<li>Multi-stage review chains pair automated filtering with secondary human verification.</li>
				</ul>
			</div>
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
						Our multi-stage validation pipeline combines automated enrichment, human verification, and QA replays to prevent data decay and keep CRM feeds current. Every record receives a confidence score before it is published back to your systems.
					</p>
					<div class="bg-slate/5 rounded-lg p-6 border border-slate-muted/20">
						<h3 class="font-semibold text-navy mb-3">Typical Use Cases</h3>
						<ul class="space-y-2 text-slate-light">
							<li class="flex items-start">
								<span class="text-blue-trust mr-2">•</span>
							<span>B-to-B lead verification and enrichment</span>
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
							<div class="text-xl font-semibold">Adaptive capacity aligned to your intake cadence</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Accuracy SLA</div>
							<div class="text-xl font-semibold">Dual-review controls preserve record integrity</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Turnaround Time</div>
							<div class="text-xl font-semibold">Prioritized queues keep critical updates current</div>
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
						Architected workflows combine machine detection, contextual human review, and rapid escalation so harmful content is remediated before it impacts your community. Every escalation is documented for auditability.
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
							<div class="text-xl font-semibold">Triage crews monitor clients around the clock</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Response Time</div>
							<div class="text-xl font-semibold">Prompt triage handoffs keep incidents contained</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Languages Supported</div>
							<div class="text-xl font-semibold">Multilingual teams with diverse language coverage</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Wellbeing Protocol</div>
							<div class="text-xl font-semibold">ISO-aligned wellbeing protocol</div>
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
						Specialized pods work alongside your platform teams to review in-game economies, NFT marketplaces, and metaverse experiences. We handle edge cases, fraud patterns, and dispute scenarios where automation struggles.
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
							<div class="text-xl font-semibold">Flexible handling of marketplace and gaming events</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Fraud Detection</div>
							<div class="text-xl font-semibold">Custom rule sets with behavioral analytics</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Specialist Training</div>
							<div class="text-xl font-semibold">Platform-specific certifications and scenario drills</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Escalation SLA</div>
							<div class="text-xl font-semibold">Priority response with defined restoration paths</div>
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
						Human feedback pipelines support RLHF, ranking, and annotation projects. Labelers perform multi-pass reviews with bias detection, escalation for ambiguity, and blended QA before data is released to model teams.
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
							<div class="text-xl font-semibold">Certified annotators with thorough vetting</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Quality Standards</div>
							<div class="text-xl font-semibold">Multi-pass QA with consensus scoring</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Domain Expertise</div>
							<div class="text-xl font-semibold">Medical, Legal, Finance and other high-regulation sectors</div>
						</div>
						<div class="border-l-2 border-blue-trust pl-4">
							<div class="text-slate-muted text-sm mb-1">Data Security</div>
							<div class="text-xl font-semibold">SOC-aligned controls with encryption and pseudonymization</div>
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
