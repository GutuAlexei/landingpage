
import type { LayoutLoad } from './$types';
import { createSupabaseLoadClient } from '$lib/supabaseClient';

export const load: LayoutLoad = async ({ fetch, data, depends }) => {
    depends('supabase:auth');

    const supabase = createSupabaseLoadClient(fetch, data);

    const {
        data: { session },
    } = await supabase.auth.getSession();

    // We can also return the user/role from server data if needed, but session is key for client
    return { supabase, session, user: data.user, role: data.role, cookies: data.cookies };
};
