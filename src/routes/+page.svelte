<script lang="ts">
	import { Shield, Zap, CheckCircle } from 'lucide-svelte';
	import { tick } from 'svelte';

	const monthOptions = Array.from({ length: 12 }, (_, index) => {
		const date = new Date();
		date.setMonth(date.getMonth() + index);
		const monthValue = String(date.getMonth() + 1).padStart(2, '0');
		return {
			value: `${date.getFullYear()}-${monthValue}`,
			label: date.toLocaleDateString('en-US', { month: 'long' })
		};
	});

	const generateDayOptions = (month: string) => {
		const [year, monthIndex] = month.split('-').map(Number);
		const daysInMonth = new Date(year, monthIndex, 0).getDate();
		return Array.from({ length: daysInMonth }, (_, i) => ({
			value: String(i + 1).padStart(2, '0'),
			label: `${i + 1}`
		}));
	};

	const hourOptions = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
	const minuteOptions = ['00', '15', '30', '45'];
	const timezoneOptions = ['UTC', 'GMT', 'ET', 'PT'];

	const formInputClasses =
		'w-full bg-slate border border-slate-muted/30 rounded-lg px-4 py-3 text-white placeholder-slate-muted/70 focus:outline-none focus:border-blue-trust';

let showConsultationForm = $state(false);
let submittingConsultation = $state(false);
let submitMessage = $state('');
let submitError = $state('');
let toastError = $state('');
	let contactName = $state('');
	let contactEmail = $state('');
	let contactCompany = $state('');
	let projectScope = $state('');
	let selectedMonth = $state(monthOptions[0]?.value ?? '');
	let dayOptions = $state(generateDayOptions(monthOptions[0]?.value ?? ''));
	let selectedDay = $state('');

$effect(() => {
	const options = generateDayOptions(selectedMonth);
	dayOptions = options;
	if (!options.some((opt) => opt.value === selectedDay)) {
		selectedDay = options[0]?.value ?? '01';
	}
});
	let selectedHour = $state('10');
	let selectedMinute = $state('00');
	let selectedTimezone = $state('UTC');

	const openConsultationForm = async (event?: Event) => {
		event?.preventDefault();
		showConsultationForm = !showConsultationForm;
		await tick();
		if (showConsultationForm) {
			document
				.getElementById('consultation-form')
				?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	};

	const resetConsultationForm = () => {
		contactName = '';
		contactEmail = '';
		contactCompany = '';
		projectScope = '';
		selectedMonth = monthOptions[0]?.value ?? '';
		dayOptions = generateDayOptions(selectedMonth);
		selectedDay = dayOptions[0]?.value ?? '01';
		selectedHour = '10';
		selectedMinute = '00';
		selectedTimezone = 'UTC';
	};

	const submitConsultation = async (event?: Event) => {
		event?.preventDefault();
		submitMessage = '';
		submitError = '';
		toastError = '';

		if (!contactName.trim() || !contactEmail.trim()) {
			submitError = 'Name and email are required.';
			return;
		}

		const timeslots: string[] = [];
		const structuredSlot = `${selectedMonth}-${selectedDay} ${selectedHour}:${selectedMinute} ${selectedTimezone}`;
		timeslots.push(structuredSlot);

		if (timeslots.length === 0) {
			submitError = 'Let us know at least one preferred timeslot.';
			return;
		}

		submittingConsultation = true;

		try {
			const response = await fetch('/api/consultations', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: contactName.trim(),
					email: contactEmail.trim(),
					company: contactCompany.trim(),
					project_scope: projectScope.trim(),
					timeslots
				})
			});

			const result = await response.json();

			if (!response.ok || !result?.success) {
				throw new Error(result?.error || 'Unable to schedule consultation.');
			}

			resetConsultationForm();
			submitMessage = 'Thanks! Consultation request received.';
			submitError = '';
			toastError = '';
			showConsultationForm = false;
			setTimeout(() => {
				submitMessage = '';
			}, 10000);
		} catch (error) {
			submitError = error instanceof Error ? error.message : 'Unable to submit request.';
			const errorMessage = submitError;
			toastError = errorMessage;
			setTimeout(() => {
				if (toastError === errorMessage) {
					toastError = '';
				}
			}, 5000);
		} finally {
			submittingConsultation = false;
		}
	};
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
			<div class="flex justify-center">
				<a href="#consultation" class="btn-primary text-lg px-10 py-3">Request Infrastructure</a>
			</div>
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
<section id="consultation" class="section-dark py-20">
	<div class="container-base">
		<div class="max-w-3xl mx-auto text-center">
			<h2 class="heading-lg text-white mb-6">Ready to Deploy Human Infrastructure?</h2>
			<p class="text-xl text-slate-muted mb-8">
				Speak with our infrastructure team to discuss your data validation, content moderation, or AI training requirements.
			</p>
			<div class="flex flex-col items-center gap-4">
				<button class="btn-primary text-lg px-8 py-3" onclick={openConsultationForm}>
					Schedule Consultation
				</button>

				{#if submitMessage}
					<div class="bg-green-900/30 border border-green-500/40 text-green-200 text-sm px-4 py-3 rounded">
						{submitMessage}
					</div>
				{/if}

				{#if toastError}
					<div class="bg-red-900/30 border border-red-500/40 text-red-200 text-sm px-4 py-3 rounded">
						{toastError}
					</div>
				{/if}
			</div>

			{#if showConsultationForm}
				<form
					id="consultation-form"
					class="bg-navy mt-10 p-8 rounded-xl border border-slate-muted/20 space-y-6 text-left shadow-lg"
					onsubmit={submitConsultation}
				>
					<div class="grid gap-6 md:grid-cols-2">
						<div>
							<label class="text-sm text-slate-muted mb-2 block" for="consult-name">Full Name</label>
							<input
								type="text"
								id="consult-name"
								class={formInputClasses}
								bind:value={contactName}
								required
								placeholder="Alex Morgan"
							/>
						</div>
						<div>
							<label class="text-sm text-slate-muted mb-2 block" for="consult-email">Work Email</label>
							<input
								type="email"
								id="consult-email"
								class={formInputClasses}
								bind:value={contactEmail}
								required
								placeholder="alex@company.com"
							/>
						</div>
					</div>

					<div class="grid gap-6 md:grid-cols-2">
						<div>
							<label class="text-sm text-slate-muted mb-2 block" for="consult-company">Company</label>
							<input
								type="text"
								id="consult-company"
								class={formInputClasses}
								bind:value={contactCompany}
								placeholder="SolidusGrid"
							/>
						</div>
						<div>
							<label class="text-sm text-slate-muted mb-2 block" for="consult-scope">Project Focus</label>
							<input
								type="text"
								id="consult-scope"
								class={formInputClasses}
								bind:value={projectScope}
								placeholder="e.g. Trust & Safety, RLHF pods"
							/>
						</div>
					</div>

					<div>
						<p class="text-sm text-slate-muted mb-3 font-medium">Exact availability (Date & Time)</p>
						<div class="grid gap-4 md:grid-cols-2">
							<div class="flex flex-col bg-slate/40 border border-slate-muted/20 rounded-lg p-4 space-y-3">
								<p class="text-xs text-slate-muted uppercase tracking-wide">Date</p>
								<div class="grid grid-cols-2 gap-3">
									<div class="flex flex-col">
										<label class="text-xs text-slate-muted mb-1" for="slot-month">Month</label>
										<select
											id="slot-month"
											class={formInputClasses}
											bind:value={selectedMonth}
										>
											{#each monthOptions as option}
												<option value={option.value}>{option.label}</option>
											{/each}
										</select>
									</div>
									<div class="flex flex-col">
										<label class="text-xs text-slate-muted mb-1" for="slot-day">Day</label>
										<select id="slot-day" class={formInputClasses} bind:value={selectedDay}>
											{#each dayOptions as option}
												<option value={option.value}>{option.label}</option>
											{/each}
										</select>
									</div>
								</div>
							</div>
							<div class="flex flex-col bg-slate/40 border border-slate-muted/20 rounded-lg p-4 space-y-3">
								<p class="text-xs text-slate-muted uppercase tracking-wide">Time</p>
								<div class="grid grid-cols-3 gap-3">
									<div class="flex flex-col">
										<label class="text-xs text-slate-muted mb-1" for="slot-hour">Hour</label>
										<select id="slot-hour" class={formInputClasses} bind:value={selectedHour}>
											{#each hourOptions as hour}
												<option value={hour}>{hour}</option>
											{/each}
										</select>
									</div>
									<div class="flex flex-col">
										<label class="text-xs text-slate-muted mb-1" for="slot-minute">Minutes</label>
										<select id="slot-minute" class={formInputClasses} bind:value={selectedMinute}>
											{#each minuteOptions as minute}
												<option value={minute}>{minute}</option>
											{/each}
										</select>
									</div>
									<div class="flex flex-col">
										<label class="text-xs text-slate-muted mb-1" for="slot-zone">Timezone</label>
										<select id="slot-zone" class={formInputClasses} bind:value={selectedTimezone}>
											{#each timezoneOptions as zone}
												<option value={zone}>{zone}</option>
											{/each}
										</select>
									</div>
								</div>
							</div>
						</div>
					</div>

					{#if submitError}
						<div class="bg-red-900/30 border border-red-500/40 text-red-200 text-sm px-4 py-3 rounded">
							{submitError}
						</div>
					{/if}

					{#if submitMessage}
						<div class="bg-green-900/30 border border-green-500/40 text-green-200 text-sm px-4 py-3 rounded">
							{submitMessage}
						</div>
					{/if}

					<div class="flex justify-end">
						<button
							type="submit"
							class="btn-primary px-8 py-3"
							disabled={submittingConsultation}
						>
							{submittingConsultation ? 'Sending...' : 'Submit Consultation Request'}
						</button>
					</div>
				</form>
			{/if}
		</div>
	</div>
</section>
