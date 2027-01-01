/**
 * Submit a form to Netlify Forms. Submissions appear in the Netlify dashboard
 * (Site → Forms), where email notifications can be turned on.
 * Each form name must be declared in static/__forms.html.
 */
export type FormName = 'contact' | 'newsletter' | 'checkout-newsletter';

export async function submitForm(name: FormName, fields: Record<string, string>): Promise<void> {
	// Netlify Forms only exist on a deployed site; pretend locally so the UI can be tested.
	if (import.meta.env.DEV) {
		console.info(`[Lumé] Netlify form "${name}" (not sent in dev):`, fields);
		await new Promise((r) => setTimeout(r, 500));
		return;
	}

	const body = new URLSearchParams({ 'form-name': name, 'bot-field': '', ...fields });
	const res = await fetch('/__forms.html', {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: body.toString()
	});
	if (!res.ok) throw new Error(`Form submission failed (${res.status})`);
}
