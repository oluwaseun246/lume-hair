/**
 * Identifies the signed-in customer on the server from the Supabase access token
 * the browser sends as `Authorization: Bearer <token>`.
 */
import { createClient, type User } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$app/env/public';

const supabase =
	PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_PUBLISHABLE_KEY
		? createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
				auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
			})
		: null;

/** The customer behind the request, or null (no/invalid token, or Supabase not configured). */
export async function userFromRequest(request: Request): Promise<User | null> {
	const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
	if (!supabase || !token) return null;
	const { data, error } = await supabase.auth.getUser(token);
	return error ? null : data.user;
}

/** True when the request comes from a store admin (see is_admin() in supabase/setup.sql). */
export async function isAdminRequest(request: Request): Promise<boolean> {
	const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
	if (!token || !PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_PUBLISHABLE_KEY) return false;
	// Ask the database as this user, so its security rules decide.
	const asUser = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
		global: { headers: { Authorization: `Bearer ${token}` } }
	});
	const { data, error } = await asUser.rpc('is_admin');
	return !error && data === true;
}
