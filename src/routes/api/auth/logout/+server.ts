import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, cookies }) => {
    await locals.supabase.auth.signOut();
    cookies.delete('session_jwt', { path: '/' });

    return json({ success: true });
};
