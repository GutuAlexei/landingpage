<script lang="ts">
	import { supabase } from '$lib/supabaseClient';
	import { Database, UserPlus, Loader2, ArrowLeft } from 'lucide-svelte';
	import { env } from '$env/dynamic/public';
	import { browser } from '$app/environment';

	let firstName = '';
	let lastName = '';
	let phone = '';
	let email = '';
	let password = '';
	let loading = false;
	let message = '';

	const resolvedSiteUrl = () => {
		const base = browser ? window.location.origin : env.PUBLIC_SITE_URL || 'http://localhost:5173';
		return base.replace(/\/$/, '');
	};

	const handleSignUp = async (event: SubmitEvent) => {
		event.preventDefault();
		loading = true;
		message = '';

		const sbUrl = (supabase as any).supabaseUrl || '';
		if (sbUrl.includes('placeholder')) {
			message =
				'Configuration Error: Supabase keys are missing. Please create a .env file with your project keys.';
			loading = false;
			return;
		}

		const fullName =
			[firstName.trim(), lastName.trim()]
				.filter((part) => part.length > 0)
				.join(' ')
				.trim() || 'New User';

		const { error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				emailRedirectTo: `${resolvedSiteUrl()}/login`,
				data: {
					full_name: fullName,
					first_name: firstName.trim(),
					last_name: lastName.trim(),
					phone: phone.trim()
				}
			}
		});

		if (error) {
			message = error.message;
		} else {
			message = 'Check your email for the confirmation link!';
			firstName = '';
			lastName = '';
			phone = '';
			email = '';
			password = '';
		}

		loading = false;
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
			<h2 class="text-3xl font-bold text-white tracking-tight">Request Access</h2>
			<p class="text-sm text-slate-muted">Submit your details to get an admin or specialist account.</p>
		</div>

		<div class="bg-navy p-8 rounded-lg border border-slate-muted/20">
			<button
				class="text-sm text-slate-muted hover:text-white flex items-center gap-2 mb-6"
				onclick={() => (window.location.href = '/login')}
				type="button"
			>
				<ArrowLeft class="w-4 h-4" />
				Back to sign in
			</button>

			{#if message}
				<div class="bg-navy/40 border border-blue-trust/40 text-blue-200 p-3 rounded text-sm text-center mb-4">
					{message}
				</div>
			{/if}

			<form class="space-y-4" onsubmit={handleSignUp}>
				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="first-name" class="sr-only">First name</label>
						<input
							id="first-name"
							name="first-name"
							type="text"
							required
							bind:value={firstName}
							class="w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust text-sm"
							placeholder="First name"
						/>
					</div>
					<div>
						<label for="last-name" class="sr-only">Last name</label>
						<input
							id="last-name"
							name="last-name"
							type="text"
							required
							bind:value={lastName}
							class="w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust text-sm"
							placeholder="Last name"
						/>
					</div>
				</div>

				<div>
					<label for="phone" class="sr-only">Phone number</label>
					<input
						id="phone"
						name="phone"
						type="tel"
						required
						bind:value={phone}
						class="w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust text-sm"
						placeholder="Phone number"
					/>
				</div>

				<div>
					<label for="email" class="sr-only">Work email</label>
					<input
						id="email"
						name="email"
						type="email"
						autocomplete="email"
						required
						bind:value={email}
						class="w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust text-sm"
						placeholder="Work email"
					/>
				</div>

				<div>
					<label for="password" class="sr-only">Password</label>
					<input
						id="password"
						name="password"
						type="password"
						required
						bind:value={password}
						class="w-full px-3 py-3 border border-slate-muted/30 placeholder-slate-muted/50 text-white bg-slate rounded-md focus:outline-none focus:ring-blue-trust focus:border-blue-trust text-sm"
						placeholder="Password"
					/>
				</div>

				<button
					type="submit"
					disabled={loading}
					class="group relative w-full flex justify-center py-3 px-4 border border-blue-trust text-sm font-medium rounded-md text-white bg-transparent hover:bg-blue-trust/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-trust disabled:opacity-50 transition-colors"
				>
					{#if loading}
						<Loader2 class="animate-spin -ml-1 mr-2 h-4 w-4" />
					{:else}
						<UserPlus class="-ml-1 mr-2 h-4 w-4 opacity-70" />
					{/if}
					Request access
				</button>
			</form>

			<p class="text-sm text-slate-muted text-center mt-6">
				Already have an account?
				<a href="/login" class="text-blue-trust hover:text-blue-400 font-medium">Sign in</a>
			</p>
		</div>
	</div>
</div>
