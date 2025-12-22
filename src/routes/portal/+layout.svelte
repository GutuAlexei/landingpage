<script lang="ts">
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { Database, User, LogOut, LayoutDashboard, Briefcase } from 'lucide-svelte';
    import '../../app.css'; // Ensure tailwind is loaded

	let session = $state<any>(null);
    let userRole = $state('client'); // default
    let loading = $state(true);
    let { data, children } = $props();

	onMount(async () => {
		const { data: s } = await supabase.auth.getSession();
		session = s.session;
        
        if (!session) {
            window.location.href = '/login';
            return;
        }

        // Fetch User Role
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .single();
        
        if (profile) userRole = profile.role;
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
    <div class="min-h-screen bg-slate flex">
        <!-- Sidebar -->
        <aside class="w-64 bg-navy border-r border-slate-muted/20 hidden md:flex flex-col">
            <div class="p-6">
                <a href="/" class="flex items-center space-x-2">
					<div class="w-8 h-8 bg-blue-trust rounded flex items-center justify-center">
						<Database class="w-5 h-5 text-white" />
					</div>
					<span class="text-white text-lg font-bold tracking-wide">SOLIDUS</span>
				</a>
            </div>

            <nav class="flex-1 px-4 space-y-2 mt-4">
                <a href="/portal/candidate" class="flex items-center px-4 py-3 text-slate-light hover:bg-slate-muted/10 hover:text-white rounded-lg transition-colors group">
                    <User class="w-5 h-5 mr-3 group-hover:text-blue-trust" />
                    Candidate Portal
                </a>
                
                <a href="/portal/worker" class="flex items-center px-4 py-3 text-slate-light hover:bg-slate-muted/10 hover:text-white rounded-lg transition-colors group">
                    <Briefcase class="w-5 h-5 mr-3 group-hover:text-green-400" />
                    Worker Workspace
                </a>
            </nav>

            <div class="p-4 border-t border-slate-muted/10">
                <button onclick={handleSignOut} class="flex items-center w-full px-4 py-2 text-slate-muted hover:text-white transition-colors text-sm">
                    <LogOut class="w-4 h-4 mr-2" />
                    Sign Out
                </button>
            </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 overflow-y-auto">
            <!-- Mobile Header -->
            <header class="md:hidden bg-navy border-b border-slate-muted/20 p-4 flex justify-between items-center sticky top-0 z-20">
                 <span class="text-white font-bold">SOLIDUS PORTAL</span>
                 <button onclick={handleSignOut} class="text-slate-muted">
                    <LogOut class="w-5 h-5" />
                 </button>
            </header>

            <div class="p-6 md:p-12 max-w-5xl mx-auto">
                {@render children()}
            </div>
        </main>
    </div>
{/if}
