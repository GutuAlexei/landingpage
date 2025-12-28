<script lang="ts">
	import '../app.css';
	import { Shield, Database, Lock } from 'lucide-svelte';
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { getPortalUrlForRole } from '$lib/utils/portalConfig';
	import { clientPortalConfig } from '$lib/utils/portalConfig.client';

	let { children, data } = $props();

	const navLinks = [
		{ href: '/infrastructure', label: 'Infrastructure' },
		{ href: '/company', label: 'Company' },
		{ href: '/careers', label: 'Careers' }
	];

	const hideLandingNav = $derived(
		$page.url.pathname.startsWith('/portal') || $page.url.pathname.startsWith('/dashboard')
	);

	const toPortalRole = (role: string | null | undefined) =>
		role === 'admin' ? 'admin' : role === 'specialist' ? 'specialist' : 'client';

	const navAccessHref = $derived(
		data?.user ? getPortalUrlForRole(toPortalRole(data?.role), clientPortalConfig) : '/login'
	);
	const navAccessLabel = $derived(data?.user ? 'Go to Portal' : 'Client Access');

	const isActiveNav = (href: string) => $page.url.pathname.startsWith(href);

	let mobileMenuOpen = $state(false);

	$effect(() => {
		$page.url.pathname;
		mobileMenuOpen = false;
	});

	const scrollToHashTarget = () => {
		if (typeof window === 'undefined') return;

		const { hash } = window.location;
		if (!hash) return;

		const target = document.querySelector(hash);
		if (target) {
			requestAnimationFrame(() => {
				target.scrollIntoView({ behavior: 'smooth', block: 'start' });
			});
		}
	};

	onMount(() => {
		scrollToHashTarget();
	});

	afterNavigate(() => {
		scrollToHashTarget();
	});
</script>

<div class="min-h-screen flex flex-col">
	<!-- Navbar -->
	{#if !hideLandingNav}
		<nav class="bg-navy border-b border-slate-muted/10 sticky top-0 z-50">
			<div class="container-base">
				<div class="flex items-center justify-between h-16">
					<!-- Logo -->
					<a href="/" class="flex items-center space-x-2">
						<div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
							<Database class="w-5 h-5 text-white" />
						</div>
						<span class="text-white text-xl font-bold tracking-wide">SOLIDUSGRID</span>
					</a>

					<!-- Navigation Links -->
					<div class="hidden md:flex items-center space-x-8">
						{#each navLinks as link}
							<a
								href={link.href}
								class={`nav-link ${isActiveNav(link.href) ? 'nav-link-active' : ''}`}
							>
								{link.label}
							</a>
						{/each}
						<a href={navAccessHref} class="btn-primary flex items-center justify-center">{navAccessLabel}</a>
					</div>

					<!-- Mobile Menu Button -->
					<button
						class="md:hidden text-white"
						type="button"
						aria-label={`${mobileMenuOpen ? 'Close' : 'Open'} mobile menu`}
						aria-expanded={mobileMenuOpen}
						aria-controls="mobile-primary-navigation"
						onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							{#if mobileMenuOpen}
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
							{:else}
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
							{/if}
						</svg>
					</button>
				</div>
			</div>
			{#if mobileMenuOpen}
				<div
					id="mobile-primary-navigation"
					class="md:hidden border-t border-slate-muted/20 bg-navy/95 backdrop-blur-sm"
				>
					<div class="container-base py-6 flex flex-col gap-4">
						{#each navLinks as link}
							<a
								href={link.href}
								class={`nav-link ${isActiveNav(link.href) ? 'nav-link-active' : ''} block text-base`}
								onclick={() => (mobileMenuOpen = false)}
							>
								{link.label}
							</a>
						{/each}
						<a
							href={navAccessHref}
							class="btn-primary flex items-center justify-center w-full"
							onclick={() => (mobileMenuOpen = false)}
						>
							{navAccessLabel}
						</a>
					</div>
				</div>
			{/if}
		</nav>
	{/if}

	<!-- Main Content -->
	<main class="flex-grow">
		{@render children()}
	</main>

	<!-- Footer -->
	<footer class="bg-navy text-slate-muted border-t border-slate-muted/10">
		<div class="container-base py-12">
			<!-- Top Section -->
			<div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
				<!-- Company Info -->
				<div class="col-span-1">
					<div class="flex items-center space-x-2 mb-4">
						<div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
							<Database class="w-5 h-5 text-white" />
						</div>
						<span class="text-white text-lg font-bold">SOLIDUSGRID</span>
					</div>
					<p class="text-sm mb-4">Managed Human Infrastructure for the Data-First Economy</p>
					<p class="text-sm">Remote-First Secure Environments<br />Distributed Operational Nodes</p>
				</div>

				<!-- Services -->
				<div>
					<h3 class="text-white font-semibold mb-3">Infrastructure</h3>
					<ul class="space-y-2 text-sm">
						<li><a href="/infrastructure#validation" class="hover:text-white transition-colors">Commercial Data Validation</a></li>
						<li><a href="/infrastructure#trust" class="hover:text-white transition-colors">Trust & Safety Infrastructure</a></li>
						<li><a href="/infrastructure#digital" class="hover:text-white transition-colors">Digital Asset Operations</a></li>
						<li><a href="/infrastructure#ai" class="hover:text-white transition-colors">RLHF & Data Annotation</a></li>
					</ul>
				</div>

				<!-- Company -->
				<div>
					<h3 class="text-white font-semibold mb-3">Company</h3>
					<ul class="space-y-2 text-sm">
						<li><a href="/company" class="hover:text-white transition-colors">About Us</a></li>
						<li><a href="/careers" class="hover:text-white transition-colors">Careers</a></li>
						<li><a href="/contact" class="hover:text-white transition-colors">Contact</a></li>
					</ul>
				</div>

				<!-- Compliance Badges -->
				<div>
					<h3 class="text-white font-semibold mb-3">Compliance</h3>
					<div class="space-y-3">
						<div class="flex items-center space-x-2 text-sm">
							<Shield class="w-4 h-4" />
							<span>ISO 27001 Aligned Protocols</span>
						</div>
						<div class="flex items-center space-x-2 text-sm">
							<Lock class="w-4 h-4" />
							<span>GDPR Compliant Workflows</span>
						</div>
						<div class="flex items-center space-x-2 text-sm">
							<Database class="w-4 h-4" />
							<span>SOC 2 Type II</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Legal Section -->
			<div class="border-t border-slate-muted/10 pt-8">
				<div class="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
					<div class="text-sm">
						© {new Date().getFullYear()} SolidusGrid Ltd. All rights reserved.
					</div>
					<div class="flex flex-wrap gap-6 text-sm">
						<a href="/legal/privacy" class="hover:text-white transition-colors">Privacy Policy</a>
						<a href="/legal/dpa" class="hover:text-white transition-colors">DPA</a>
						<a href="/legal/modern-slavery" class="hover:text-white transition-colors">Modern Slavery Statement</a>
						<a href="/legal/terms" class="hover:text-white transition-colors">Terms of Service</a>
					</div>
				</div>
			</div>
		</div>
	</footer>
</div>
