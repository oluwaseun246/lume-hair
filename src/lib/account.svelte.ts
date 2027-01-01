/**
 * Customer accounts.
 *
 * - With Supabase configured (see supabase.ts): real accounts with email + password, email
 *   confirmation, password reset and Google sign-in. Sessions persist across visits.
 * - Without it (demo mode): accounts are saved in this browser only and passwords are not checked.
 *
 * The wishlist is kept in this browser, and also in the customer's account (Supabase user
 * metadata) when signed in, so it follows them to any device. Order history comes from Stripe
 * (see orders.svelte.ts and /api/orders).
 */
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { authEnabled, getSupabase } from './supabase.ts';
import { ui } from './ui.svelte.ts';
import { orders } from './orders.svelte.ts';

export type User = {
	name: string;
	email: string;
	memberSince: string;
	/** How the account was created. */
	provider?: 'email' | 'google';
	avatar?: string;
};

/** Result of an action: an error message to show, or nothing on success. */
export type AuthResult = { error?: string; needsConfirmation?: boolean };

export { authEnabled };

const USER_KEY = 'lume-user';
const USERS_KEY = 'lume-users';
const WISHLIST_KEY = 'lume-wishlist';

function read<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function write(key: string, value: unknown) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage blocked: state still works for this visit.
	}
}

function toUser(u: SupabaseUser): User {
	const meta = u.user_metadata ?? {};
	const email = u.email ?? '';
	return {
		name: meta.full_name || meta.name || email.split('@')[0],
		email,
		memberSince: (u.created_at ?? new Date().toISOString()).slice(0, 10),
		provider: u.app_metadata?.provider === 'google' ? 'google' : 'email',
		avatar: meta.avatar_url || meta.picture || undefined
	};
}

/** Supabase's messages, reworded for shoppers. */
function friendly(message: string): string {
	const m = message.toLowerCase();
	if (m.includes('invalid login credentials')) return 'That email and password don’t match. Try again or reset your password.';
	if (m.includes('email not confirmed')) return 'Please confirm your email first: we sent you a link when you signed up.';
	if (m.includes('already registered')) return 'An account with this email already exists. Try signing in.';
	if (m.includes('password should') || m.includes('weak password')) return 'Please choose a stronger password (at least 8 characters).';
	if (m.includes('rate limit') || m.includes('too many') || m.includes('security purposes'))
		return 'Too many attempts. Please wait a minute and try again.';
	if (m.includes('same password') || m.includes('different from the old')) return 'Your new password must be different from the old one.';
	if (m.includes('failed to fetch') || m.includes('network')) return 'We couldn’t reach the server. Check your connection and try again.';
	return 'Something went wrong. Please try again.';
}

const origin = () => window.location.origin;

class Account {
	user = $state<User | null>(null);
	wishlist = $state<string[]>([]);
	ready = $state(false);
	/** True after opening a password-reset link, until a new password is saved. */
	recovering = $state(false);

	load() {
		if (this.ready) return;
		this.wishlist = read<string[]>(WISHLIST_KEY, []);

		const supabase = getSupabase();
		if (!supabase) {
			this.user = read<User | null>(USER_KEY, null);
			this.ready = true;
			return;
		}

		// An expired or already-used email link comes back with an error in the URL.
		const hash = new URLSearchParams(window.location.hash.slice(1));
		const linkError = hash.get('error_description');
		if (linkError) {
			history.replaceState(history.state, '', window.location.pathname + window.location.search);
			ui.openAuth(
				'signin',
				/expired|invalid/i.test(linkError)
					? 'That email link has expired or was already used. Sign in, or request a new link.'
					: 'We couldn’t complete that sign-in. Please try again.'
			);
		}

		supabase.auth.onAuthStateChange((event, session) => {
			this.user = session?.user ? toUser(session.user) : null;
			if (event === 'PASSWORD_RECOVERY') this.recovering = true;
			if (event === 'SIGNED_OUT') {
				this.recovering = false;
				this.#syncedFor = null;
				orders.sync(null);
			}
			this.ready = true;
			// Supabase warns against awaiting its own calls inside this callback: defer them.
			const u = session?.user;
			const token = session?.access_token ?? null;
			if (u && this.#syncedFor !== u.id && (event === 'INITIAL_SESSION' || event === 'SIGNED_IN')) {
				this.#syncedFor = u.id;
				setTimeout(() => {
					this.#mergeWishlist(u);
					orders.sync(token);
				}, 0);
			}
		});
	}

	/** The user whose wishlist and orders were last loaded, so each sign-in syncs once. */
	#syncedFor: string | null = null;

	/** Combine this browser's wishlist with the one saved in the account, and save the result to both. */
	async #mergeWishlist(u: SupabaseUser) {
		const saved: string[] = Array.isArray(u.user_metadata?.wishlist) ? u.user_metadata.wishlist : [];
		const merged = [...new Set([...saved, ...this.wishlist])];
		this.wishlist = merged;
		write(WISHLIST_KEY, merged);
		if (merged.length !== saved.length) await this.#saveWishlist();
	}

	async #saveWishlist() {
		const supabase = getSupabase();
		if (!supabase || !this.user) return;
		await supabase.auth.updateUser({ data: { wishlist: this.wishlist } });
	}

	/** Refresh the signed-in customer's order history (e.g. when opening the Orders tab). */
	async refreshOrders() {
		const supabase = getSupabase();
		if (!supabase) return;
		const { data } = await supabase.auth.getSession();
		await orders.sync(data.session?.access_token ?? null);
	}

	// ---------- Demo mode (no Supabase) ----------

	#users(): Record<string, User> {
		return read<Record<string, User>>(USERS_KEY, {});
	}

	#setDemoUser(user: User | null) {
		this.user = user;
		write(USER_KEY, user);
	}

	// ---------- Actions ----------

	async register(name: string, email: string, password: string): Promise<AuthResult> {
		const supabase = getSupabase();
		const key = email.trim().toLowerCase();
		if (!supabase) {
			const users = this.#users();
			if (users[key]) return { error: 'An account with this email already exists. Try signing in.' };
			const user: User = { name: name.trim(), email: key, memberSince: new Date().toISOString().slice(0, 10), provider: 'email' };
			write(USERS_KEY, { ...users, [key]: user });
			this.#setDemoUser(user);
			return {};
		}

		const { data, error } = await supabase.auth.signUp({
			email: key,
			password,
			options: { data: { full_name: name.trim() }, emailRedirectTo: `${origin()}/account` }
		});
		if (error) return { error: friendly(error.message) };
		// Supabase hides whether an email is taken: a known address comes back with no identities.
		if (data.user && data.user.identities?.length === 0)
			return { error: 'An account with this email already exists. Try signing in.' };
		return { needsConfirmation: !data.session };
	}

	async signIn(email: string, password: string): Promise<AuthResult> {
		const supabase = getSupabase();
		const key = email.trim().toLowerCase();
		if (!supabase) {
			const user = this.#users()[key];
			if (!user) return { error: 'No account found with that email. Create one below.' };
			this.#setDemoUser(user);
			return {};
		}
		const { error } = await supabase.auth.signInWithPassword({ email: key, password });
		return error ? { error: friendly(error.message) } : {};
	}

	/** Leaves the site for Google, then comes back to the same page signed in. */
	async signInWithGoogle(): Promise<AuthResult> {
		const supabase = getSupabase();
		if (!supabase) return { error: 'Google sign-in isn’t available right now. Please use email instead.' };
		const { error } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: { redirectTo: window.location.href.split('#')[0] }
		});
		return error ? { error: friendly(error.message) } : {};
	}

	async sendPasswordReset(email: string): Promise<AuthResult> {
		const supabase = getSupabase();
		if (!supabase) return { error: 'Password reset isn’t available in demo mode.' };
		const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
			redirectTo: `${origin()}/account/reset-password`
		});
		return error ? { error: friendly(error.message) } : {};
	}

	async resendConfirmation(email: string): Promise<AuthResult> {
		const supabase = getSupabase();
		if (!supabase) return {};
		const { error } = await supabase.auth.resend({
			type: 'signup',
			email: email.trim().toLowerCase(),
			options: { emailRedirectTo: `${origin()}/account` }
		});
		return error ? { error: friendly(error.message) } : {};
	}

	async updatePassword(password: string): Promise<AuthResult> {
		const supabase = getSupabase();
		if (!supabase) return { error: 'Passwords aren’t used in demo mode.' };
		const { error } = await supabase.auth.updateUser({ password });
		if (error) return { error: friendly(error.message) };
		this.recovering = false;
		return {};
	}

	async updateName(name: string): Promise<AuthResult> {
		if (!this.user) return {};
		const supabase = getSupabase();
		if (!supabase) {
			const user = { ...this.user, name: name.trim() };
			write(USERS_KEY, { ...this.#users(), [user.email]: user });
			this.#setDemoUser(user);
			return {};
		}
		const { data, error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
		if (error) return { error: friendly(error.message) };
		if (data.user) this.user = toUser(data.user);
		return {};
	}

	async signOut() {
		const supabase = getSupabase();
		if (supabase) {
			await supabase.auth.signOut();
			// The wishlist is saved in the account; don't leave it on a shared device.
			this.wishlist = [];
			write(WISHLIST_KEY, null);
		} else this.#setDemoUser(null);
		this.user = null;
	}

	// ---------- Wishlist ----------

	isSaved(id: string) {
		return this.wishlist.includes(id);
	}

	toggleWish(id: string) {
		this.wishlist = this.isSaved(id) ? this.wishlist.filter((w) => w !== id) : [...this.wishlist, id];
		write(WISHLIST_KEY, this.wishlist);
		this.#saveWishlist().catch(() => {});
	}
}

export const account = new Account();
