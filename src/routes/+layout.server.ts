import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { getRoleHome } from '$lib/utils/roleRedirect';

export const load: LayoutServerLoad = async ({ locals, cookies, url }) => {

    if (url.pathname === '/' && locals.user) {
        const role = locals.role || 'client';
        throw redirect(303, getRoleHome(role));
    }

    // The 'user' and 'role' are already populated in locals by hooks.server.ts
    return {
        user: locals.user,
        role: locals.role || 'anon',
        cookies: cookies.getAll(), // Pass cookies to client for hydration
    };
};
