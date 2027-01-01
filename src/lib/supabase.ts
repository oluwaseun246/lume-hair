/**
 * Supabase client for customer accounts (browser only).
 * Without PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_PUBLISHABLE_KEY the site falls back to demo accounts.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$app/env/public';

export const authEnabled = Boolean(PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_PUBLISHABLE_KEY);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
	if (!authEnabled || typeof window === 'undefined') return null;
	client ??= createClient(PUBLIC_SUPABASE_URL!, PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
		auth: {
			persistSession: true,
			autoRefreshToken: true,
			// Email links (confirm sign-up, reset password) and Google return with the session in the URL.
			detectSessionInUrl: true,
			// Implicit flow: email links work even when opened in a different browser or on a phone.
			flowType: 'implicit'
		}
	});
	return client;
}
