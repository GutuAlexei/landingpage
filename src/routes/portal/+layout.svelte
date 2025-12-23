<script lang="ts">
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { Database, LogOut } from 'lucide-svelte';
    import '../../app.css'; // Ensure tailwind is loaded

	let { data, children } = $props();
	let session = $state<any>(null);
    let userRole = $state('client'); // default
    let loading = $state(true);

    $effect(() => {
        const sessionFromData = data?.session ?? null;
        if (session === null && sessionFromData) {
            session = sessionFromData;
        }

        const roleFromData = data?.role ?? null;
        if (roleFromData && (userRole === 'client' || userRole === 'anon')) {
            userRole = roleFromData;
        }
    });

	onMount(async () => {
		const { data: s } = await supabase.auth.getSession();
		session = s.session;
        
        if (!session) {
            window.location.href = '/login';
            return;
        }

        if (!userRole || userRole === 'anon') {
            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .single();

            if (profile) userRole = profile.role;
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
        <div class="animate-pulse flex flex-col items-center">
            <div class="w-12 h-12 bg-navy rounded-full mb-4"></div>
            <div class="h-4 w-32 bg-navy rounded"></div>
        </div>
    </div>
{:else}
    <div class="min-h-screen bg-slate flex flex-col">
        <header class="bg-navy border-b border-slate-muted/20 sticky top-0 z-20">
            <div class="container-base py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div class="flex items-center space-x-3">
                    <div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
						<Database class="w-5 h-5 text-white" />
					</div>
					<div>
                        <span class="text-white font-bold block">SOLIDUS PORTAL</span>
                        <span class="text-slate-muted text-xs uppercase tracking-wide">
                            {userRole === 'client' ? 'Candidate Workspace' : 'Operational Workspace'}
                        </span>
                    </div>
                </div>

                <nav class="flex items-center gap-2 flex-wrap text-sm">
                    {#if userRole === 'client'}
                        <a href="/portal/candidate" class="px-3 py-1 rounded border border-transparent text-slate-light hover:text-white hover:border-white transition-colors">
                            Candidate Portal
                        </a>
                    {/if}
                    
                    {#if userRole === 'specialist' || userRole === 'admin'}
                        <a href="/portal/worker" class="px-3 py-1 rounded border border-transparent text-slate-light hover:text-white hover:border-white transition-colors">
                            Worker Workspace
                        </a>
                    {/if}
                </nav>

                <div class="flex items-center gap-4">
                    {#if session?.user?.email}
                        <span class="text-slate-muted text-sm truncate max-w-[160px] md:max-w-none">{session.user.email}</span>
                    {/if}
                    <button
                        onclick={handleSignOut}
                        class="text-xs border border-slate-muted px-3 py-1 rounded text-slate-muted hover:text-white hover:border-white transition-colors flex items-center gap-2"
                    >
                        <LogOut class="w-4 h-4" />
                        Disconnect
                    </button>
                </div>
            </div>
        </header>

        <main class="flex-1">
            <div class="container-base py-8">
                {@render children()}
            </div>
        </main>
    </div>
{/if}
