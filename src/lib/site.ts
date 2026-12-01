import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'work'>;

export const SITE = {
  name: 'Vanshika Singh',
  title: 'Vanshika Singh — Writer',
  description:
    'Vanshika Singh is a writer trained in creative writing for four years: short stories, scripts, journalism, criticism and oral history. Former intern, Bangalore Mirror.',
  email: 'singhvanshika134@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vanshika134',
  timezone: 'Asia/Kolkata',
};

/** Her bio, verbatim from the original portfolio. */
export const BIO = {
  lead: 'I am a writer',
  p1: 'with four years of formal training in Creative Writing, during which I developed my voice across both fiction and nonfiction. From short stories and play scripts to journalistic pieces and oral history, I have explored a variety of writing styles and formats.',
  p2: 'My internship at Bangalore Mirror gave me valuable insight into professional journalism and writing for a wider audience. Having spent four years refining my craft, I look forward to applying my skills and perspective to professional writing opportunities.',
  portfolio: 'This portfolio brings together a selection of my work across different genres and formats.',
  available: 'Available for professional writing, journalism, editorial, and scriptwriting opportunities.',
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
