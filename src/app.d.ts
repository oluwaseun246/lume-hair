// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			/** Link-preview overrides for this page (see src/routes/+layout.svelte). */
			og?: { title?: string; description?: string; image?: string; type?: string };
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
