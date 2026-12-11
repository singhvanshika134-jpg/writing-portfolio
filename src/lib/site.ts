import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'work'>;

export const SITE = {
  name: 'Vanshika Singh',
  title: 'Vanshika Singh · Writer',
  description:
    'Vanshika Singh is a creative writer based in Bengaluru. Short stories, play scripts, journalism, essays and oral history. Former intern at Bangalore Mirror.',
  email: 'singhvanshika134@gmail.com',
  phone: '+91 92345 28859',
  phoneHref: 'tel:+919234528859',
  linkedin: 'https://www.linkedin.com/in/vanshika134',
  linkedinHandle: 'vanshika134',
  timezone: 'Asia/Kolkata',
};

/** Her bio, in her words (December 2026 revision). */
export const BIO = {
  lead: 'I am a writer',
  p1: 'Through four years of formal training in Creative Writing, I have developed my voice across both fiction and non-fiction. From short stories and play scripts to journalistic pieces and oral history, I have explored a variety of writing styles and formats.',
  p2: 'This portfolio brings together a selection of my work across different genres and formats, giving a sense of my writing, interests and approach to storytelling.',
  note: ['Creative writer', 'Based in Bengaluru', 'Former intern, <em>Bangalore Mirror</em>'],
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
