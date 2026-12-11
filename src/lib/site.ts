import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'work'>;

export const SITE = {
  name: 'Vanshika Singh',
  title: 'Vanshika Singh · Writer',
  description:
    'Vanshika Singh is a copywriter and content writer based in Bengaluru. Brand naming, website copy and social campaigns, plus journalism, essays and fiction. Former intern at Bangalore Mirror.',
  email: 'singhvanshika134@gmail.com',
  phone: '+91 92345 28859',
  phoneHref: 'tel:+919234528859',
  linkedin: 'https://www.linkedin.com/in/vanshika134',
  linkedinHandle: 'vanshika134',
  timezone: 'Asia/Kolkata',
};

/** Her bio, in her words (December 2026 revision: copywriting first). */
export const BIO = {
  lead: 'I write things people actually read',
  body: [
    '(You got this far. Promising start.)',
    'Copywriter. Content writer. Spends an unreasonable amount of time on three-word taglines.',
    'I once told a factory its roof was slacking off. I named a bar after a radio request, so you can order a drink the way your parents ordered a song. And I gave Whisper a government ministry to fix every leak in India. It failed at all of them except one, and that was the brief.',
    'I trained at Bangalore Mirror, where deadlines came daily and adjectives had to justify their existence. I still write like an editor is watching: check the facts, find the angle, cut the filler.',
    'Before brands, I wrote screenplays, short stories, news reports and an ad for a box that slaps people. Different forms, same job: get someone to keep reading.',
    'Got a brief? I’d love a go at it.',
  ],
  note: ['Copywriter', 'Bengaluru', 'Ex-newsroom', 'Still thinks in headlines'],
  available: 'Available for copywriting, social media, journalism, editorial and scriptwriting opportunities.',
};

export async function allWork() {
  const items = await getCollection('work');
  return items.sort((a, b) => a.data.order - b.data.order);
}

export async function featuredWork() {
  const items = await getCollection('work', (w) => w.data.featured);
  return items.sort((a, b) => a.data.featuredOrder - b.data.featuredOrder);
}

/** Reading order used for "Next piece": featured first, then the rest of the archive. */
export async function readingOrder() {
  const [f, all] = await Promise.all([featuredWork(), allWork()]);
  return [...f, ...all.filter((w) => !w.data.featured)];
}

export const metaLine = (w: Work) => [w.data.type, w.data.publication, w.data.year].filter(Boolean).join(' · ');
export const pad = (n: number) => String(n).padStart(2, '0');
