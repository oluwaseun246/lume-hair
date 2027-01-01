/** Downloads rows as a CSV file (opens in Excel, Numbers and Google Sheets). */
export function downloadCsv(filename: string, header: string[], rows: (string | number)[][]) {
	const cell = (v: string | number) => {
		const s = String(v ?? '');
		return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
	};
	const text = [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
	const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
	const a = Object.assign(document.createElement('a'), { href: url, download: filename });
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
