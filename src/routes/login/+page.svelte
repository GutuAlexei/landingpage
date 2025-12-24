<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { Database, Lock, Loader2 } from 'lucide-svelte';
	import { getPortalUrlForRole } from '$lib/utils/portalConfig';
	import { clientPortalConfig } from '$lib/utils/portalConfig.client';
	
	let loading = false;
	let email = '';
	let password = '';
	let rememberMe = true;
	let message = '';
	
	const handleLogin = async (event: SubmitEvent) => {
		event.preventDefault();
		loading = true;
		message = '';

		try {
			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ email, password, remember: rememberMe })
			});

			const result = await response.json();

			if (!response.ok) {
				message = result?.error || 'Unable to login. Please try again.';
				return;
			}

			const role = result?.role || 'client';
			const destination = getPortalUrlForRole(role, clientPortalConfig);
			window.location.href = destination;
		} catch (error) {
			console.error('Login Error:', error);
			message = 'Unable to reach authentication server. Please try again.';
		} finally {
			loading = false;
		}
	};

	const handleSignUp = async () => {
		loading = true;
		message = '';

		// Check if Supabase is configured
		const sbUrl = (supabase as any).supabaseUrl || '';
		if (sbUrl.includes('placeholder')) {
			message = "Configuration Error: Supabase keys are missing. Please create a .env file with your project keys.";
			loading = false;
			return;
		}

		const { error } = await supabase.auth.signUp({
			email,
			password
		});
		
		if (error) {
			message = error.message;
		} else {
			message = "Check your email for the confirmation link!";
		}
		loading = false;
	}
</script>

<div class="min-h-screen bg-slate flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
	<div class="max-w-md w-full space-y-8 bg-navy p-8 rounded-lg border border-slate-muted/20">
		<div class="text-center">
			<div class="flex justify-center mb-4">
				<div class="w-12 h-12 bg-blue-trust rounded flex items-center justify-center">
					<Database class="w-6 h-6 text-white" />
				</div>
			</div>
			<h2 class="mt-2 text-3xl font-bold text-white tracking-tight">Client Access</h2>
			<p class="mt-2 text-sm text-slate-muted">
				Sign in to your SolidusGrid infrastructure dashboard
			</p>
		</div>

		{#if message}
			<div class="bg-red-900/50 border border-red-500/50 text-red-200 p-3 rounded text-sm text-center">
				{message}
			</div>
		{/if}

		<form class="mt-8 space-y-6" onsubmit={handleLogin}>
			<div class="rounded-md shadow-sm -space-y-px">
				<div class="mb-4">
					<label for="email-address" class="sr-only">Email address</label>
					<input id="email-address" name="email" type="email" autocomplete="email" required bind:value={email}
						class="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate fill-slate rounded-t-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust focus:z-10 sm:text-sm" 
						placeholder="Email address">
				</div>
				<div>
					<label for="password" class="sr-only">Password</label>
					<input id="password" name="password" type="password" autocomplete="current-password" required bind:value={password}
						class="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-b-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust focus:z-10 sm:text-sm" 
						placeholder="Password">
				</div>
			</div>

			<div class="flex items-center justify-between">
				<div class="flex items-center">
					<input id="remember-me" name="remember-me" type="checkbox" bind:checked={rememberMe} class="h-4 w-4 text-blue-trust focus:ring-blue-trust border-gray-300 rounded">
					<label for="remember-me" class="ml-2 block text-sm text-slate-muted">
						Remember me
					</label>
				</div>

				<div class="text-sm">
					<a href="/login#forgot-password" class="font-medium text-blue-trust hover:text-blue-400">
						Forgot your password?
					</a>
				</div>
			</div>

			<div class="flex gap-4">
				<button type="submit" disabled={loading}
					class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-navy bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-trust disabled:opacity-50 transition-colors">
					{#if loading}
						<Loader2 class="animate-spin -ml-1 mr-2 h-4 w-4" />
					{:else}
						<Lock class="-ml-1 mr-2 h-4 w-4 opacity-70" />
					{/if}
					Sign in
				</button>
				<button type="button" onclick={handleSignUp} disabled={loading}
					class="group relative w-full flex justify-center py-3 px-4 border border-blue-trust text-sm font-medium rounded-md text-white bg-transparent hover:bg-blue-trust/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-trust disabled:opacity-50 transition-colors">
					Sign up
				</button>
			</div>
		</form>
	</div>
</div>
