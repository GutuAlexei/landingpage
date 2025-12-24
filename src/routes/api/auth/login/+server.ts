import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createSessionToken } from '$lib/server/jwt';
import { dev } from '$app/environment';

export const POST: RequestHandler = async ({ request, locals, cookies }) => {
    const { email, password, remember = false } = await request.json().catch(() => ({}));

    if (!email || !password) {
        return json(
            { error: 'Email and password are required.' },
            { status: 400 }
        );
    }

    const { data, error } = await locals.supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error || !data.user) {
        return json(
            { error: error?.message ?? 'Invalid credentials.' },
            { status: 401 }
        );
    }

    const user = data.user;

    const { data: profile } = await locals.supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

    const role = profile?.role ?? 'client';

    let token: string;
    try {
        token = await createSessionToken({
            sub: user.id,
            email: user.email ?? '',
            role,
        });
    } catch (error) {
        console.error('Failed to create session token', error);
        return json(
            {
                error:
                    'Server misconfiguration detected. Please set JWT_SECRET in the environment.',
            },
            { status: 500 }
        );
    }

    if (remember) {
        cookies.set(
            'session_jwt',
            token,
            {
                httpOnly: true,
                sameSite: 'lax',
                secure: !dev,
                path: '/',
                maxAge: 60 * 60 * 24,
            }
        );
    } else {
        cookies.delete('session_jwt', { path: '/' });
    }

    return json({
        user: { id: user.id, email: user.email },
        role,
    });
};
