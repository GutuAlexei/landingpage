<script lang="ts">
	import { Shield, CheckCircle, AlertTriangle, FileText } from 'lucide-svelte';
</script>

<svelte:head>
	<title>Validation Guidelines | SolidusGrid</title>
</svelte:head>

<section class="section-dark py-20 min-h-screen">
	<div class="container-base">
		<div class="max-w-4xl mx-auto">
			<div class="mb-12">
				<p class="text-blue-trust font-mono text-sm uppercase tracking-widest mb-4">Internal Protocol V.4.0.2</p>
				<h1 class="heading-lg text-white mb-6">Data Validation Guidelines</h1>
				<p class="text-xl text-slate-muted leading-relaxed">
					Standard operating procedures for Level 1-3 infrastructure specialists. Adherence to these protocols is monitored by automated QA nodes.
				</p>
			</div>

			<div class="grid gap-8">
				<!-- Core Principles -->
				<div class="bg-navy p-8 rounded-lg border border-slate-muted/20">
					<div class="flex items-center gap-3 mb-6">
						<Shield class="w-6 h-6 text-blue-trust" />
						<h2 class="text-xl font-bold text-white">Core Validation Vectors</h2>
					</div>
					<div class="space-y-6 text-slate-light">
						<div class="pl-4 border-l-2 border-blue-trust/30">
							<h3 class="text-white font-semibold mb-2">1. The Principle of Double Confirmation</h3>
							<p>Unless explicitly stated in the batch manifest, all primary data points must be verified against at least two independent sources. Single-source validation allows for a margin of error that is unacceptable for downstream enterprise clients.</p>
						</div>
						<div class="pl-4 border-l-2 border-green-500/30">
							<h3 class="text-white font-semibold mb-2">2. Null-State Differentiation</h3>
							<p>Distinguish cleanly between "Missing Data" (null), "Not Applicable" (N/A), and "Zero Value" (0). These are distinct states that trigger different algorithmic responses in client pipelines. Confusing them will result in an immediate flag on your accuracy score.</p>
						</div>
						<div class="pl-4 border-l-2 border-orange-500/30">
							<h3 class="text-white font-semibold mb-2">3. Anomaly Reporting</h3>
							<p>If a data pattern deviates by more than 2-sigma from the batch standard, do not force-fit the validation. Escalate via the "Flag for Review" function. We prioritize accuracy over completion speed for anomalous nodes.</p>
						</div>
					</div>
				</div>

				<!-- Process Flow -->
				<div class="bg-navy p-8 rounded-lg border border-slate-muted/20">
					<div class="flex items-center gap-3 mb-6">
						<FileText class="w-6 h-6 text-green-400" />
						<h2 class="text-xl font-bold text-white">Standard Output Formatting</h2>
					</div>
					<div class="prose prose-invert max-w-none text-slate-light">
						<ul class="list-disc pl-5 space-y-2">
							<li><strong>Text Strings:</strong> Maintain original casing unless specialized casing (e.g., Title Case) is requested in the task brief. Strip all leading/trailing whitespace.</li>
							<li><strong>Numerical Data:</strong> Do not include currency symbols or commas in raw data fields unless the field is specifically typed as a 'Formatted String'. Precision should match the source document.</li>
							<li><strong>Dates:</strong> Strict ISO 8601 format (YYYY-MM-DD) is required for all temporal data points. Ambiguous dates (e.g., 02/03/24) should be cross-referenced with document metadata or flagged.</li>
						</ul>
					</div>
				</div>

				<!-- Accuracy Warning -->
				<div class="bg-red-500/5 p-8 rounded-lg border border-red-500/20">
					<div class="flex items-start gap-3">
						<AlertTriangle class="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
						<div>
							<h2 class="text-xl font-bold text-white mb-2">Accuracy Thresholds & Consequences</h2>
							<p class="text-slate-muted mb-4">
								Your specialized clearance level is dynamic. It is recalculated after every 50-task batch based on weighted accuracy scores.
							</p>
							<div class="grid sm:grid-cols-3 gap-4">
								<div class="bg-navy/50 p-4 rounded border border-red-500/10">
									<div class="text-2xl font-bold text-green-400">98%+</div>
									<div class="text-xs text-slate-muted uppercase tracking-wide mt-1">Priority Access</div>
								</div>
								<div class="bg-navy/50 p-4 rounded border border-red-500/10">
									<div class="text-2xl font-bold text-blue-trust">95-98%</div>
									<div class="text-xs text-slate-muted uppercase tracking-wide mt-1">Standard Operations</div>
								</div>
								<div class="bg-navy/50 p-4 rounded border border-red-500/10">
									<div class="text-2xl font-bold text-red-400">&lt;95%</div>
									<div class="text-xs text-slate-muted uppercase tracking-wide mt-1">Retraining / Suspension</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

            <div class="mt-12 text-center">
                <p class="text-slate-muted text-sm mb-4">By proceeding with tasks, you acknowledge you have read and understood these protocols.</p>
                <a href="https://os.solidusgrid.com/portal/worker" class="btn-primary inline-flex items-center gap-2">
                    <CheckCircle class="w-4 h-4" />
                    Acknowledge & Open OS Workspace
                </a>
            </div>
		</div>
	</div>
</section>
