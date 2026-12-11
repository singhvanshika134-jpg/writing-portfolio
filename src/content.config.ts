import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

const block = z.object({
  type: z.enum(['p', 'direction', 'cue', 'scene', 'h3', 'ul', 'ol', 'blockquote', 'links', 'qa']),
  text: z.string().optional(),
  speaker: z.string().optional(),
  items: z.array(z.union([z.string(), z.object({ label: z.string(), url: z.string() })])).optional(),
});

const work = defineCollection({
  loader: file('src/data/work.json'),
  schema: z.object({
    title: z.string(),
    category: z.enum(['Fiction', 'Non-fiction', 'Copywriting']),
    section: z.string(),
    type: z.string(),
    format: z.string(),
    publication: z.string().nullable(),
    year: z.number().nullable(),
    byline: z.string().nullable(),
    dek: z.string(),
    firstLine: z.string(),
    words: z.number(),
    readMinutes: z.number(),
    featured: z.boolean(),
    featuredOrder: z.number(),
    order: z.number(),
    externalUrl: z.string().url().nullable(),
    body: z.array(block),
  }),
});

export const collections = { work };
