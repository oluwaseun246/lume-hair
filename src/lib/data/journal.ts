/**
 * Journal articles. The store edits them in /admin → Journal (saved with the store settings);
 * these samples are used until then. Article text is plain: a blank line starts a new paragraph,
 * and a line starting with "## " is a heading.
 */

/** An article as stored and edited. */
export type JournalPost = {
	slug: string;
	title: string;
	excerpt: string;
	category: string;
	/** ISO date, e.g. 2026-12-10 */
	date: string;
	image: string;
	body: string;
	/** Product ids shown under the article. */
	shop: string[];
	/** Unticked: saved as a draft, not shown on the site. */
	published: boolean;
};

/** An article ready to show. */
export type Article = JournalPost & {
	readMinutes: number;
	sections: { heading?: string; paragraphs: string[] }[];
};

type SampleSource = {
	slug: string;
	title: string;
	excerpt: string;
	category: string;
	date: string;
	readMinutes: number;
	image: string;
	shop?: string[];
	sections: { heading?: string; paragraphs: string[] }[];
};

const curlyImg = '/samples/curly_img.webp';
const shampooImg = '/samples/shampoo_img.webp';
const laceImg = '/samples/lace_mg.webp';
const edgeImg = '/samples/edge_img.webp';

const samples: SampleSource[] = [
	{
		slug: 'choosing-your-texture',
		title: 'How to Choose the Right Wig Texture for You',
		excerpt: 'Straight, body wave or kinky curly? A simple guide to finding the texture that suits your lifestyle, upkeep and look.',
		category: 'Guides',
		date: '2026-12-10',
		readMinutes: 5,
		image: curlyImg,
		shop: ['brazilian-body-wave', 'ginger-straight-lace', 'curly-closure'],
		sections: [
			{
				paragraphs: [
					'The right texture is the difference between a wig you wear and a wig you love. Before you think about length or colour, think about how you want your hair to move, and how much time you want to spend on it each morning.'
				]
			},
			{
				heading: 'Start with your routine',
				paragraphs: [
					'Straight and body wave textures are the easiest to live with. They brush out quickly, hold their shape after washing and take heat well if you like to switch up your style.',
					'Curly and kinky curly textures give unbeatable volume and blend beautifully with natural hair, but they need more moisture and a gentler hand when detangling.'
				]
			},
			{
				heading: 'Match your natural hair',
				paragraphs: [
					'If you plan to leave some of your own hair out, choose a texture close to your natural pattern. Kinky curly blends seamlessly with 4A–4C hair, while body wave works well with relaxed or silk-pressed leave-out.'
				]
			},
			{
				heading: 'Think about the occasion',
				paragraphs: [
					'Sleek straight is timeless for work and formal events. Water wave and curly bring a relaxed, holiday feel. Many of our customers keep two units: an everyday texture and a statement one.'
				]
			}
		]
	},
	{
		slug: 'wig-wash-routine',
		title: 'The 5-Step Wash Routine That Makes Wigs Last',
		excerpt: 'A gentle, salon-approved routine to keep your human hair wig soft, shiny and tangle-free for a year or more.',
		category: 'Care',
		date: '2026-11-28',
		readMinutes: 4,
		image: shampooImg,
		shop: ['moisturizing-shampoo', 'argan-oil-elixir', 'heat-guard-spray'],
		sections: [
			{
				paragraphs: [
					'Human hair wigs do not get the natural oils your scalp provides, so how you wash them matters. Wash every 10–14 wears, or sooner if you use a lot of product.'
				]
			},
			{
				heading: '1. Detangle before you wet it',
				paragraphs: ['Work through the hair with a wide-tooth comb, starting at the ends and moving up to the roots. Never brush a wet curly unit.']
			},
			{
				heading: '2. Shampoo in lukewarm water',
				paragraphs: ['Use a sulfate-free shampoo and smooth it downwards. Avoid rubbing or twisting, which causes tangles and matting.']
			},
			{
				heading: '3. Condition the lengths',
				paragraphs: ['Apply conditioner from mid-length to ends, keeping it off the lace and knots. Leave for five minutes, then rinse in cool water to seal the cuticle.']
			},
			{
				heading: '4. Blot and air-dry',
				paragraphs: ['Press out water with a microfibre towel and let the wig dry on a stand. Heat-drying a damp wig is the fastest way to lose shine.']
			},
			{
				heading: '5. Finish with a light oil',
				paragraphs: ['A few drops of argan oil through the ends restores softness and protects against friction until the next wash.']
			}
		]
	},
	{
		slug: 'hd-lace-vs-transparent-lace',
		title: 'HD Lace vs Transparent Lace: What’s the Difference?',
		excerpt: 'Both promise an invisible hairline, but they are not the same. Here is how to choose the lace that suits your skin and lifestyle.',
		category: 'Guides',
		date: '2026-11-14',
		readMinutes: 3,
		image: laceImg,
		shop: ['water-wave-hd-lace', 'glueless-body-wave'],
		sections: [
			{
				paragraphs: [
					'The lace is what makes a wig look like it grows from your scalp. The finer and thinner it is, the more it disappears against your skin.'
				]
			},
			{
				heading: 'Transparent lace',
				paragraphs: [
					'Transparent lace is light and breathable and works well on lighter to medium skin tones. It is slightly more durable, which makes it a good choice for frequent wear.'
				]
			},
			{
				heading: 'HD lace',
				paragraphs: [
					'HD lace is thinner and softer, and melts into almost every skin tone without tinting. It needs a gentler touch when applying and removing, but the result is the most natural hairline available.'
				]
			},
			{
				heading: 'Our recommendation',
				paragraphs: ['If an undetectable hairline is your priority, choose HD. If you want something low-fuss for everyday wear, transparent lace is a great place to start.']
			}
		]
	},
	{
		slug: 'protect-your-natural-hair',
		title: 'Protecting Your Natural Hair Under a Wig',
		excerpt: 'Wigs are one of the best protective styles, as long as you look after what is underneath. Simple habits for healthy edges and growth.',
		category: 'Care',
		date: '2026-10-30',
		readMinutes: 4,
		image: edgeImg,
		shop: ['grow-edge-stimulator', 'argan-oil-elixir'],
		sections: [
			{
				paragraphs: ['A wig should give your natural hair a rest, not extra stress. These habits keep your hair and edges healthy between installs.']
			},
			{
				heading: 'Prep with moisture',
				paragraphs: ['Cleanse, condition and seal your hair before braiding or wrapping it down. Dry, brittle hair breaks more easily under a cap.']
			},
			{
				heading: 'Go easy on the edges',
				paragraphs: ['Avoid tight braids at the hairline and give your edges a break from glue and tape. Glueless units with adjustable straps are kinder for everyday wear.']
			},
			{
				heading: 'Take regular breaks',
				paragraphs: ['Remove your wig at night when you can, and give your scalp a day off each week to breathe, cleanse and massage.']
			}
		]
	}
];

/** The sample articles, in the editable format. */
export const samplePosts: JournalPost[] = samples.map((a) => ({
	slug: a.slug,
	title: a.title,
	excerpt: a.excerpt,
	category: a.category,
	date: a.date,
	image: a.image,
	shop: a.shop ?? [],
	published: true,
	body: a.sections.map((sec) => [sec.heading ? `## ${sec.heading}` : '', ...sec.paragraphs].filter(Boolean).join('\n\n')).join('\n\n')
}));

/** Splits article text into sections: "## " lines are headings, blank lines separate paragraphs. */
export function toArticle(p: JournalPost): Article {
	const sections: Article['sections'] = [{ paragraphs: [] }];
	for (const block of p.body.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)) {
		if (block.startsWith('## ')) {
			const [head, ...rest] = block.split('\n');
			sections.push({ heading: head.slice(3).trim(), paragraphs: rest.join(' ').trim() ? [rest.join(' ').trim()] : [] });
		} else sections[sections.length - 1].paragraphs.push(block.replace(/\s*\n\s*/g, ' '));
	}
	const words = p.body.split(/\s+/).filter(Boolean).length;
	return { ...p, sections: sections.filter((s) => s.heading || s.paragraphs.length), readMinutes: Math.max(1, Math.round(words / 200)) };
}

/** Published articles, newest first. */
export const publishedArticles = (posts: JournalPost[]) =>
	posts.filter((p) => p.published && p.slug && p.title).map(toArticle).toSorted((a, b) => b.date.localeCompare(a.date));

export const formatDate = (iso: string) =>
	new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
