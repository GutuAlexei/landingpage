// See https://kit.svelte.dev/docs/types#app
import { SupabaseClient, Session, User } from '@supabase/supabase-js';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			supabase: SupabaseClient;
			getSession: () => Promise<Session | null>;
			user: User | null;
			role: string | null;
		}
		interface PageData {
			session: Session | null;
			user: User | null;
			role: string | null;
			cookies: any;
		}
		// interface Platform {}
	}
}

export { };
