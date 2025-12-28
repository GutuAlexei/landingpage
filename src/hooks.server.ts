import { createServerClient } from '@supabase/ssr';
import { type Handle, redirect, error as kitError } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';
import { verifySessionToken, type SessionPayload, createSessionToken } from '$lib/server/jwt';
import { getPortalUrlForRole, type PortalRole } from '$lib/utils/portalConfig';
import { serverPortalConfig } from '$lib/utils/portalConfig.server';

type AllowedRole = 'admin' | 'specialist' | 'client';

// Define protected routes and their allowed roles
const PROTECTED_ROUTES: { path: string; roles: AllowedRole[] }[] = [
    { path: '/dashboard', roles: ['admin'] },
    { path: '/portal/worker', roles: ['specialist'] },
    { path: '/portal/candidate', roles: ['client'] },
    { path: '/portal/resume', roles: ['client', 'admin'] },
];

const portalConfig = serverPortalConfig;

const SUPABASE_URL = env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.PUBLIC_SUPABASE_ANON_KEY;

const toPortalRole = (role: string | null | undefined): PortalRole =>
    role === 'admin' ? 'admin' : role === 'specialist' ? 'specialist' : 'client';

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

    event.locals.getSession = async () => {
        const {
            data: { session },
            error,
        } = await event.locals.supabase.auth.getSession();
        if (error) {
            console.error('Error retrieving session', error);
            return null;
        }
        return session;
    };

    // 2. Validate Session/JWT
    // reliable way to get user is getUser(), which validates the JWT on Supabase Auth server
    const {
        data: { user },
    } = await event.locals.supabase.auth.getUser();

    event.locals.user = user;
    event.locals.role = 'anon'; // default

    const refreshSessionToken = async (payload: SessionPayload) => {
        try {
            const token = await createSessionToken(payload);
            event.cookies.set('session_jwt', token, {
                httpOnly: true,
                sameSite: 'lax',
                secure: event.url.protocol === 'https:',
                path: '/',
                maxAge: 60 * 60 * 24,
            });
        } catch (error) {
            console.error('Failed to refresh session token', error);
        }
    };

    // 3. Check Permissions (RBAC) if user is logged in
    if (user) {
        let resolvedRole: AllowedRole = 'client';

        if (sessionPayload && sessionPayload.sub === user.id) {
            resolvedRole = (sessionPayload.role as AllowedRole) || 'client';
        } else {
            sessionPayload = null;
        }

        const { data: profile } = await event.locals.supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        const profileRole = (profile?.role as AllowedRole) || null;

        if (profileRole && profileRole !== resolvedRole) {
            resolvedRole = profileRole;
            if (sessionPayload) {
                await refreshSessionToken({
                    ...sessionPayload,
                    role: profileRole,
                });
                sessionPayload = { ...sessionPayload, role: profileRole };
            }
        }

        event.locals.role = resolvedRole;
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

        const currentRole = event.locals.role;
        const allowed =
            (currentRole === 'admin' || currentRole === 'specialist' || currentRole === 'client') &&
            protection.roles.includes(currentRole);

        if (!allowed) {
            const destination = getPortalUrlForRole(toPortalRole(currentRole), portalConfig);
            throw redirect(303, destination);
        }
    }

    return resolve(event, {
        filterSerializedResponseHeaders(name) {
            return name === 'content-range';
        },
    });
};
