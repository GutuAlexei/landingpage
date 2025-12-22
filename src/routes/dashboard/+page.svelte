<script lang="ts">
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { Shield, Activity, Users, Database } from 'lucide-svelte';

	let session: any = null;
	let profile: any = null;
	let loading = true;

	onMount(async () => {
		const { data } = await supabase.auth.getSession();
		session = data.session;
		
		if (session) {
			const { data: profileData } = await supabase
				.from('profiles')
				.select('*')
				.eq('id', session.user.id)
				.single();
			profile = profileData;
		} else {
			window.location.href = '/login';
		}
		loading = false;
	});

	const handleSignOut = async () => {
		try {
			await fetch('/api/auth/logout', { method: 'POST' });
		} catch (error) {
			console.error('Logout Error:', error);
		} finally {
			await supabase.auth.signOut();
			window.location.href = '/';
		}
	};
</script>

{#if loading}
	<div class="min-h-screen bg-slate flex items-center justify-center">
		<div class="text-white">Loading interface...</div>
	</div>
{:else if session}
	<div class="min-h-screen bg-slate">
		<!-- Dashboard Header -->
		<header class="bg-navy border-b border-slate-muted/20">
			<div class="container-base py-4 flex justify-between items-center">
				<div class="flex items-center space-x-3">
					<div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
						<Database class="w-5 h-5 text-white" />
					</div>
					<span class="text-white font-bold">INFRASTRUCTURE DASHBOARD</span>
				</div>
				<div class="flex items-center space-x-4">
					<span class="text-slate-muted text-sm">{session.user.email}</span>
					<button on:click={handleSignOut} class="text-xs border border-slate-muted px-3 py-1 rounded text-slate-muted hover:text-white hover:border-white transition-colors">
						Disconnect
					</button>
				</div>
			</div>
		</header>

		<div class="container-base py-12">
			<!-- Welcome Section -->
			<div class="mb-12">
				<h1 class="heading-lg text-white mb-2">Operational Overview</h1>
				<p class="text-slate-muted">User ID: <span class="font-mono text-blue-trust">{session.user.id}</span></p>
			</div>

			<!-- Stats Grid -->
			<div class="grid md:grid-cols-3 gap-8 mb-12">
				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-slate-light font-medium">Active Nodes</h3>
						<Activity class="w-5 h-5 text-green-400" />
					</div>
					<div class="text-3xl font-bold text-white mb-1">24</div>
					<div class="text-sm text-green-400 flex items-center">
						<span class="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></span>
						Operational
					</div>
				</div>

				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-slate-light font-medium">Pending Validations</h3>
						<Shield class="w-5 h-5 text-blue-trust" />
					</div>
					<div class="text-3xl font-bold text-white mb-1">842</div>
					<div class="text-sm text-slate-muted">Queue depth: low</div>
				</div>

				<div class="bg-navy p-6 rounded-lg border border-slate-muted/20">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-slate-light font-medium">Team Access</h3>
						<Users class="w-5 h-5 text-orange-400" />
					</div>
					<div class="text-3xl font-bold text-white mb-1">Admin</div>
					<div class="text-sm text-slate-muted">Level 3 Clearance</div>
				</div>
			</div>

			<!-- Interaction Area -->
			<div class="bg-navy rounded-lg p-8 border border-slate-muted/20">
				<h2 class="heading-md text-white mb-6">Initiate Validation Job</h2>
				<form class="max-w-xl space-y-4">
					<div>
						<label for="job-name" class="block text-sm font-medium text-slate-muted mb-1">Job Reference</label>
						<input type="text" id="job-name" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust" placeholder="e.g. Q4-Audit-Batch-A">
					</div>
					<div>
						<label for="dataset" class="block text-sm font-medium text-slate-muted mb-1">Target Dataset</label>
						<select id="dataset" class="w-full bg-slate border border-slate-muted/30 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-trust">
							<option>CRM Export (CSV)</option>
							<option>User Generated Content Stream</option>
							<option>Transaction Logs</option>
						</select>
					</div>
					<button type="button" class="btn-primary mt-4">Queue Job</button>
				</form>
			</div>
		</div>
	</div>
{/if}
