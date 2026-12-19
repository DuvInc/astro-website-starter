import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** One Markdown file per service, in `src/content/services/`. The file name is the URL. */
const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Position in the list. */
    order: z.number().default(99),
  }),
});

/** One Markdown file per post, in `src/content/blog/`. A draft shows in `npm run dev` only. */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      author: z.string().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
    }).refine(post => !post.cover || post.coverAlt, { message: 'A cover needs a coverAlt that describes it.' }),
});

export const collections = { services, blog };
