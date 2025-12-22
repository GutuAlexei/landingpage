import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, cookies }) => {

    // The 'user' and 'role' are already populated in locals by hooks.server.ts
    return {
        user: locals.user,
        role: locals.role || 'anon',
        cookies: cookies.getAll(), // Pass cookies to client for hydration
    };
};
