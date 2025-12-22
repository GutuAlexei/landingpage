import { createBrowserClient, isBrowser, serialize } from '@supabase/ssr';
import { type SupabaseClient } from '@supabase/supabase-js';
import { env } from '$env/dynamic/public';

export const createSupabaseLoadClient = (
    fetch: any,
    data: any
): SupabaseClient => {
    return createBrowserClient(
        env.PUBLIC_SUPABASE_URL || '',
        env.PUBLIC_SUPABASE_ANON_KEY || '',
        {
            global: {
                fetch,
            },
            cookies: {
                getAll() {
                    return data.cookies;
                },
                setAll(cookiesToSet) {
                    if (!isBrowser()) return;
                    cookiesToSet.forEach(({ name, value, options }) => {
                        document.cookie = serialize(name, value, options);
                    });
                },
            },
        }
    );
};

export const createSupabaseBrowserClient = (): SupabaseClient => {
    return createBrowserClient(
        env.PUBLIC_SUPABASE_URL || '',
        env.PUBLIC_SUPABASE_ANON_KEY || ''
    );
};

export const supabase = createSupabaseBrowserClient();
