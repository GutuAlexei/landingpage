import { createClient } from '@supabase/supabase-js'
import { env } from '$env/dynamic/public'

const supabaseUrl = env.PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = env.PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

if (!env.PUBLIC_SUPABASE_URL) {
    console.warn("WARNING: PUBLIC_SUPABASE_URL is missing. Supabase features will not work.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
