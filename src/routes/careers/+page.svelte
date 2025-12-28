<script lang="ts">
	import { MapPin, Clock, Briefcase, Globe, X, Upload, FileText, Loader2, CheckCircle } from 'lucide-svelte';
	import { fade } from 'svelte/transition';
	import { supabase } from '$lib/supabaseClient';

	interface JobListing {
		title: string;
		department: string | null;
		location: string | null;
		employment_type: string | null;
		description: string | null;
	}

	type CareersPageData = {
		jobs: JobListing[];
		prefill?: {
			name?: string;
			email?: string;
			linkedin?: string;
		} | null;
	};

	let { data }: { data: CareersPageData } = $props();
	const jobs: JobListing[] = $derived((data?.jobs ?? []) as JobListing[]);
	const applicantPrefill = $derived({
		name: data?.prefill?.name ?? '',
		email: data?.prefill?.email ?? '',
		linkedin: data?.prefill?.linkedin ?? ''
	});

	// Application Modal State
	let showModal = $state(false);
	let selectedJob = $state('');
	let isSubmitting = $state(false);
	let submitStatus = $state<'idle' | 'success' | 'error'>('idle');
	let submitError = $state('');

	// Form Fields
	let formName = $state('');
	let formEmail = $state('');
	let formLinkedin = $state('');
	let formFile = $state<File | null>(null);

	function openApplicationModal(jobTitle: string) {
		selectedJob = jobTitle;
		submitStatus = 'idle';
		submitError = '';
		formName = applicantPrefill.name || '';
		formEmail = applicantPrefill.email || '';
		formLinkedin = applicantPrefill.linkedin || '';
		formFile = null;
		showModal = true;
	}

	function handleFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		if (target.files && target.files.length > 0) {
			formFile = target.files[0];
		}
	}

	async function handleApplicationSubmit() {
		if (!formFile) {
			submitError = "Please upload a resume (PDF).";
			return;
		}

		isSubmitting = true;
		submitError = '';

		try {
			// 1. Upload Resume
			const fileExt = formFile.name.split('.').pop();
			const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
			const filePath = `${fileName}`;

			const { error: uploadError } = await supabase.storage
				.from('resumes')
				.upload(filePath, formFile);

			if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);
			
			// Get public URL (or use path if private)
			// For this we store the public URL or the path. Using path is safer if we want to sign URLs later.
			// But for now let's construct the path we can find later.
			const resumeUrl = filePath;

			// 2. Insert Application Record
			const { error: dbError } = await supabase
				.from('job_applications')
				.insert({
					full_name: formName,
					email: formEmail,
					linkedin_url: formLinkedin,
					job_title: selectedJob,
					resume_url: resumeUrl
				});

			if (dbError) throw new Error(`Database error: ${dbError.message}`);

			// 3. Notify Admin via Email
			try {
				await fetch('/api/notify-application', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						jobTitle: selectedJob,
						userEmail: formEmail,
						userName: formName,
						resumeUrl: resumeUrl
					})
				});
			} catch (emailErr) {
				console.warn('Failed to send admin email:', emailErr);
				// Don't block success message for user
			}

			submitStatus = 'success';

		} catch (e: any) {
			console.error(e);
			submitError = e.message || "An unexpected error occurred.";
		} finally {
			isSubmitting = false;
		}
	}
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
				{#if jobs.length}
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
									<button
										type="button"
										class="btn-primary"
										onclick={() => openApplicationModal(job.title ?? 'Open Role')}
									>
										Apply Now
									</button>
								</div>
							</div>

							<div class="flex flex-wrap gap-4 mb-4 text-sm">
								<div class="flex items-center text-slate-muted">
									<MapPin class="w-4 h-4 mr-1.5" />
									<span>{job.location}</span>
								</div>
								<div class="flex items-center text-slate-muted">
									<Clock class="w-4 h-4 mr-1.5" />
									<span>{job.employment_type ?? 'Full-time'}</span>
								</div>
							</div>

							<p class="text-slate-muted leading-relaxed">{job.description}</p>
						</div>
					{/each}
				{:else}
					<div class="text-center text-slate-muted bg-navy border border-dashed border-slate-muted/20 rounded-lg p-8">
						We're not hiring for new roles right now. Check back soon or submit a general application below.
					</div>
				{/if}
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
			<button
				type="button"
				class="btn-primary text-lg px-8 py-3"
				onclick={() => openApplicationModal('General Application')}
			>
				Submit General Application
			</button>
		</div>
	</div>
</section>

<!-- Application Modal -->
{#if showModal}
<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" transition:fade={{ duration: 200 }}>
	<div class="bg-navy border border-slate-muted/20 w-full max-w-lg rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
		<div class="p-6 border-b border-slate-muted/20 flex justify-between items-center bg-navy-light">
			<h3 class="text-xl font-bold text-white">Apply: {selectedJob}</h3>
			<button onclick={() => (showModal = false)} class="text-slate-muted hover:text-white transition-colors">
				<X class="w-6 h-6" />
			</button>
		</div>
		
		<div class="p-6 overflow-y-auto">
			{#if submitStatus === 'success'}
				<div class="text-center py-8">
					<div class="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
						<CheckCircle class="w-8 h-8" />
					</div>
					<h4 class="text-xl font-bold text-white mb-2">Application Received</h4>
					<p class="text-slate-muted mb-6">We have successfully recorded your details and resume. Our recruitment team will review your profile shortly.</p>
					<button class="btn-primary w-full" onclick={() => (showModal = false)}>Close</button>
				</div>
			{:else}
				<form onsubmit={handleApplicationSubmit} class="space-y-4">
					<div>
						<label for="fullname" class="block text-sm font-medium text-slate-muted mb-1">Full Name</label>
						<input type="text" id="fullname" required bind:value={formName}
							class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust transition-colors" />
					</div>
					
					<div>
						<label for="email" class="block text-sm font-medium text-slate-muted mb-1">Email Address</label>
						<input type="email" id="email" required bind:value={formEmail}
							class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust transition-colors" />
					</div>
					
					<div>
						<label for="linkedin" class="block text-sm font-medium text-slate-muted mb-1">LinkedIn URL (Optional)</label>
						<input type="url" id="linkedin" bind:value={formLinkedin}
							class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust transition-colors" />
					</div>
					
					<div>
						<label for="resume" class="block text-sm font-medium text-slate-muted mb-1">Resume / CV (PDF)</label>
						<div class="relative space-y-2">
							<input type="file" id="resume" accept=".pdf" required onchange={handleFileSelect} class="hidden" />
							<label for="resume" class="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-slate-muted/30 rounded cursor-pointer hover:border-blue-trust/50 hover:bg-slate-muted/5 transition-all">
								<div class="text-center">
									{#if formFile}
										<FileText class="w-8 h-8 text-blue-trust mx-auto mb-2" />
										<span class="text-blue-trust font-medium block">{formFile.name}</span>
										<span class="text-xs text-slate-muted block mt-1">Click to replace</span>
									{:else}
										<Upload class="w-8 h-8 text-slate-muted mx-auto mb-2" />
										<span class="text-slate-light block">Click to upload PDF</span>
										<span class="text-xs text-slate-muted block mt-1">Max 5MB</span>
									{/if}
								</div>
							</label>
							{#if formFile}
								<button type="button" class="text-xs text-red-400 hover:text-red-200 underline" onclick={() => (formFile = null)}>
									Remove file
								</button>
							{/if}
						</div>
					</div>

					{#if submitError}
						<div class="text-red-400 text-sm bg-red-900/20 p-3 rounded border border-red-500/20">
							{submitError}
						</div>
					{/if}

					<div class="pt-4">
						<button type="submit" disabled={isSubmitting} class="btn-primary w-full flex justify-center items-center py-3">
							{#if isSubmitting}
								<Loader2 class="animate-spin mr-2 w-5 h-5" />
								Sending...
							{:else}
								Submit Application
							{/if}
						</button>
					</div>
				</form>
			{/if}
		</div>
	</div>
</div>
{/if}
