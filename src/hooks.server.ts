import { createServerClient } from '@supabase/ssr';
import { type Handle, redirect, error as kitError } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';
import { verifySessionToken, type SessionPayload } from '$lib/server/jwt';

// Define protected routes and their required roles
const PROTECTED_ROUTES = [
    { path: '/dashboard', role: 'admin' },
    { path: '/portal/worker', role: 'specialist' },
    { path: '/portal/candidate', role: 'client' }, // 'client' or authenticated
    { path: '/portal/resume', role: 'client' },
];

const SUPABASE_URL = env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.PUBLIC_SUPABASE_ANON_KEY;

function ensureSupabaseEnv(): { supabaseUrl: string; supabaseAnonKey: string } {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        console.error(
            'Missing Supabase configuration. Set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY in your environment.'
        );
        throw kitError(
            500,
            'Supabase configuration missing. Please set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY.'
        );
    }

    return {
        supabaseUrl: SUPABASE_URL,
        supabaseAnonKey: SUPABASE_ANON_KEY,
    };
}

export const handle: Handle = async ({ event, resolve }) => {
    const { supabaseUrl, supabaseAnonKey } = ensureSupabaseEnv();
    const sessionCookie = event.cookies.get('session_jwt');
    let sessionPayload: SessionPayload | null = null;

    if (sessionCookie) {
        try {
            sessionPayload = await verifySessionToken(sessionCookie);
        } catch {
            event.cookies.delete('session_jwt', { path: '/' });
        }
    }

    // 1. Initialize Supabase Server Client with Cookie Handling
    event.locals.supabase = createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
            cookies: {
                getAll: () => event.cookies.getAll(),
                setAll: (cookiesToSet) => {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        event.cookies.set(name, value, { ...options, path: '/' });
                    });
                },
            },
        }
    );

    // 2. Validate Session/JWT
    // reliable way to get user is getUser(), which validates the JWT on Supabase Auth server
    const {
        data: { user },
    } = await event.locals.supabase.auth.getUser();

    event.locals.user = user;
    event.locals.role = 'anon'; // default

    // 3. Check Permissions (RBAC) if user is logged in
    if (user && sessionPayload && sessionPayload.sub === user.id) {
        event.locals.role = sessionPayload.role || 'client';
    } else if (user) {
        const { data: profile } = await event.locals.supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        event.locals.role = profile?.role || 'client';
    } else if (sessionPayload) {
        // Invalid session (no Supabase user but JWT still present)
        event.cookies.delete('session_jwt', { path: '/' });
        sessionPayload = null;
    }

    // 4. Enforce Permissions on Protected Routes
    const path = event.url.pathname;
    const protection = PROTECTED_ROUTES.find(r => path.startsWith(r.path));

    if (protection) {
        if (!user) {
            // Not logged in
            throw redirect(303, '/login');
        }

        if (protection.role === 'admin' && event.locals.role !== 'admin') {
            // Forbidden (403) - Redirect to their allowed home or error
            // For UX, we redirect them to their suitable portal or home
            throw redirect(303, '/');
        }

        if (protection.role === 'specialist' && event.locals.role !== 'specialist' && event.locals.role !== 'admin') {
            // Admins usually can access everything, or block strictly
            throw redirect(303, '/');
        }
    }

    return resolve(event, {
        filterSerializedResponseHeaders(name) {
            return name === 'content-range';
        },
    });
};
