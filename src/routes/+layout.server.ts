import { getStore } from '#lib/server/store.ts';
import type { LayoutServerLoad } from './$types';

/** Products and store settings for every page (from Supabase, or the demo data before setup). */
export const load: LayoutServerLoad = async () => getStore();
