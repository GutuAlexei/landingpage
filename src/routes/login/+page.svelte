<script lang="ts">
	import { Database, Lock, Loader2 } from 'lucide-svelte';
	import { getPortalUrlForRole } from '$lib/utils/portalConfig';
	import { clientPortalConfig } from '$lib/utils/portalConfig.client';

	let loginLoading = false;
	let loginEmail = '';
	let loginPassword = '';
	let rememberMe = true;
	let loginMessage = '';

	const handleLogin = async (event: SubmitEvent) => {
		event.preventDefault();
		loginLoading = true;
		loginMessage = '';

		try {
			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ email: loginEmail, password: loginPassword, remember: rememberMe })
			});

			const result = await response.json();

			if (!response.ok) {
				loginMessage = result?.error || 'Unable to login. Please try again.';
				return;
			}

			const role = result?.role || 'client';
			const destination = getPortalUrlForRole(role, clientPortalConfig);
			window.location.href = destination;
		} catch (error) {
			console.error('Login Error:', error);
			loginMessage = 'Unable to reach authentication server. Please try again.';
		} finally {
			loginLoading = false;
		}
	};
</script>

<div class="min-h-screen bg-slate flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
	<div class="max-w-lg w-full space-y-8">
		<div class="text-center space-y-2">
			<div class="flex justify-center mb-2">
				<div class="w-12 h-12 bg-blue-trust rounded flex items-center justify-center">
					<Database class="w-6 h-6 text-white" />
				</div>
			</div>
			<h2 class="text-3xl font-bold text-white tracking-tight">Client Access</h2>
			<p class="text-sm text-slate-muted">Sign in to manage SolidusGrid operations.</p>
		</div>

		<div class="bg-navy p-8 rounded-lg border border-slate-muted/20">
			<h3 class="text-xl font-semibold text-white mb-2">Sign In</h3>
			<p class="text-slate-muted text-sm mb-4">Administrators and specialists sign in here.</p>

			{#if loginMessage}
				<div class="bg-red-900/50 border border-red-500/50 text-red-200 p-3 rounded text-sm text-center mb-4">
					{loginMessage}
				</div>
			{/if}

			<form class="space-y-6" onsubmit={handleLogin}>
				<div>
					<label for="login-email" class="sr-only">Email address</label>
					<input
						id="login-email"
						name="email"
						type="email"
						autocomplete="email"
						required
						bind:value={loginEmail}
						class="appearance-none relative block w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust sm:text-sm"
						placeholder="Email address"
					/>
				</div>
				<div>
					<label for="login-password" class="sr-only">Password</label>
					<input
						id="login-password"
						name="password"
						type="password"
						autocomplete="current-password"
						required
						bind:value={loginPassword}
						class="appearance-none relative block w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust sm:text-sm"
						placeholder="Password"
					/>
				</div>

				<div class="flex items-center justify-between text-sm">
					<label class="flex items-center text-slate-muted gap-2">
						<input
							id="remember-me"
							name="remember-me"
							type="checkbox"
							bind:checked={rememberMe}
							class="h-4 w-4 text-blue-trust focus:ring-blue-trust border-gray-300 rounded"
						/>
						Remember me
					</label>
					<a href="/login#forgot-password" class="font-medium text-blue-trust hover:text-blue-400">
						Forgot your password?
					</a>
				</div>

				<button
					type="submit"
					disabled={loginLoading}
					class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-navy bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-trust disabled:opacity-50 transition-colors"
				>
					{#if loginLoading}
						<Loader2 class="animate-spin -ml-1 mr-2 h-4 w-4" />
					{:else}
						<Lock class="-ml-1 mr-2 h-4 w-4 opacity-70" />
					{/if}
					Sign in
				</button>
			</form>

			<p class="text-sm text-slate-muted text-center mt-6">
				Need an account?
				<a href="/signup" class="text-blue-trust hover:text-blue-400 font-medium">Request access</a>
			</p>
		</div>
	</div>
</div>
