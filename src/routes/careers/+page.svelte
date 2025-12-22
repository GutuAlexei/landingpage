<script lang="ts">
	import { MapPin, Clock, Briefcase, Globe } from 'lucide-svelte';

	interface JobListing {
		title: string;
		department: string;
		location: string;
		type: string;
		description: string;
	}

	const jobs: JobListing[] = [
		{
			title: 'Operations Analyst - Certification Program',
			department: 'Infrastructure Operations',
			location: 'London, UK / Remote',
			type: 'Full-time',
			description:
				'Support our global data validation infrastructure. Monitor quality metrics, coordinate with client technical teams, and contribute to operational process improvement.'
		},
		{
			title: 'Quality Assurance Lead',
			department: 'Trust & Safety',
			location: 'Remote (UK timezone)',
			type: 'Full-time',
			description:
				'Oversee quality protocols for our content moderation and safety workflows. Develop consensus mechanisms and calibration procedures for distributed verification teams.'
		},
		{
			title: 'Data Annotation Specialist',
			department: 'AI Training Infrastructure',
			location: 'Remote',
			type: 'Contract / Full-time',
			description:
				'Join our expert annotator pool working on RLHF and machine learning training datasets. Requires domain expertise in medical, legal, or financial domains.'
		}
	];
</script>

<svelte:head>
	<title>Careers | SolidusGrid</title>
	<meta
		name="description"
		content="Join the global data infrastructure. Work with US & UK clients. Remote flexibility. Competitive pay."
	/>
</svelte:head>

<!-- Hero Section -->
<section class="section-dark py-16 md:py-24">
	<div class="container-base">
		<div class="max-w-3xl">
			<h1 class="heading-xl text-white mb-6">Join the Global Data Infrastructure</h1>
			<p class="text-xl text-slate-muted leading-relaxed mb-8">
				Work with US & UK clients. Remote flexibility. Competitive pay.
			</p>
			<div class="flex flex-wrap gap-8 text-sm">
				<div class="flex items-center text-white">
					<Globe class="w-5 h-5 mr-2 text-blue-trust" />
					<span>Remote-First Culture</span>
				</div>
				<div class="flex items-center text-white">
					<Clock class="w-5 h-5 mr-2 text-blue-trust" />
					<span>Flexible Hours</span>
				</div>
				<div class="flex items-center text-white">
					<Briefcase class="w-5 h-5 mr-2 text-blue-trust" />
					<span>US/UK Standards Training</span>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Why SolidusGrid -->
<section class="section-light py-20">
	<div class="container-base">
		<div class="max-w-4xl mx-auto">
			<h2 class="heading-lg text-navy mb-8 text-center">Why SolidusGrid</h2>
			<div class="grid md:grid-cols-3 gap-8 mb-12">
				<div class="text-center">
					<div class="text-4xl font-bold text-blue-trust mb-2">Elastic</div>
					<div class="text-slate-light">Workforce Network</div>
				</div>
				<div class="text-center">
					<div class="text-4xl font-bold text-blue-trust mb-2">25+</div>
					<div class="text-slate-light">Enterprise Clients</div>
				</div>
				<div class="text-center">
					<div class="text-4xl font-bold text-blue-trust mb-2">99.9%</div>
					<div class="text-slate-light">Quality Standards</div>
				</div>
			</div>

			<div class="prose prose-lg max-w-none">
				<p class="text-slate-light leading-relaxed mb-6">
					SolidusGrid operates critical human verification infrastructure for data-intensive
					enterprises across financial services, technology, and regulated industries. Our teams
					ensure data quality, platform safety, and AI training accuracy where automated systems
					cannot meet client requirements.
				</p>
				<p class="text-slate-light leading-relaxed">
					We prioritize professional development, operational excellence, and sustainable work
					practices. Our distributed workforce model offers competitive compensation, geographic
					flexibility, and exposure to cutting-edge data workflows.
				</p>
			</div>
		</div>
	</div>
</section>

<!-- Open Positions -->
<section class="bg-slate py-20">
	<div class="container-base">
		<div class="max-w-4xl mx-auto">
			<h2 class="heading-lg text-white mb-4 text-center">Open Positions</h2>
			<p class="text-slate-muted text-center mb-12 text-lg">
				All roles offer competitive salaries, remote work options, and comprehensive benefits.
			</p>

			<div class="space-y-6">
				{#each jobs as job}
					<div class="bg-navy border border-slate-muted/20 rounded-lg p-6 hover:border-blue-trust/40 transition-all duration-300 group">
						<div class="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
							<div>
								<h3 class="text-2xl font-bold text-white mb-2 group-hover:text-blue-trust transition-colors">
									{job.title}
								</h3>
								<div class="text-slate-muted">{job.department}</div>
							</div>
							<div class="mt-4 md:mt-0">
								<button class="btn-primary">Apply Now</button>
							</div>
						</div>

						<div class="flex flex-wrap gap-4 mb-4 text-sm">
							<div class="flex items-center text-slate-muted">
								<MapPin class="w-4 h-4 mr-1.5" />
								<span>{job.location}</span>
							</div>
							<div class="flex items-center text-slate-muted">
								<Clock class="w-4 h-4 mr-1.5" />
								<span>{job.type}</span>
							</div>
						</div>

						<p class="text-slate-muted leading-relaxed">{job.description}</p>
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>

<!-- Application Process -->
<section class="section-light py-20">
	<div class="container-base">
		<div class="max-w-4xl mx-auto">
			<h2 class="heading-lg text-navy mb-12 text-center">Application Process</h2>

			<div class="grid md:grid-cols-4 gap-8">
				<div class="text-center">
					<div class="w-12 h-12 bg-blue-trust text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
						1
					</div>
					<h3 class="font-semibold text-navy mb-2">Submit Application</h3>
					<p class="text-sm text-slate-light">Complete our online application form</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-blue-trust text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
						2
					</div>
					<h3 class="font-semibold text-navy mb-2">Skills Assessment</h3>
					<p class="text-sm text-slate-light">Complete role-specific evaluations</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-blue-trust text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
						3
					</div>
					<h3 class="font-semibold text-navy mb-2">Interview</h3>
					<p class="text-sm text-slate-light">Meet with our operations team</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-blue-trust text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
						4
					</div>
					<h3 class="font-semibold text-navy mb-2">Onboarding</h3>
					<p class="text-sm text-slate-light">Training and certification program</p>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- CTA Section -->
<section class="section-dark py-20">
	<div class="container-base">
		<div class="max-w-3xl mx-auto text-center">
			<h2 class="heading-lg text-white mb-6">Don't See the Right Role?</h2>
			<p class="text-xl text-slate-muted mb-8">
				We're always looking for talented individuals to join our growing infrastructure team. Send us your CV and we'll keep you in mind for future openings.
			</p>
			<button class="btn-primary text-lg px-8 py-3">Submit General Application</button>
		</div>
	</div>
</section>
