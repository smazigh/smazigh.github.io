import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import pictures from './sand/pictures/index.js';

const md = (dir: string) => glob({ base: `./content/${dir}`, pattern: '*.md' });
const named = z.string().refine((s) => s in pictures, {
  error: `not a picture the sand knows. Use one of: ${Object.keys(pictures).join(', ')}, or an image file such as ./photo.jpg`,
});
const year = z.coerce.string().regex(/^\d{4}$/, 'a year such as 2026');

export const collections = {
  pages: defineCollection({ loader: md('.'), schema: z.looseObject({ title: z.string().optional() }) }),

  work: defineCollection({
    loader: md('work'),
    schema: ({ image }) =>
      z.strictObject({
        company: z.string(),
        role: z.string(),
        line: z.string(),
        from: year.optional(),
        to: year.optional(),
        when: z.string().optional(),
        city: z.string().optional(),
        logo: z.string(),
        picture: z.union([named, image()]).optional(),
        film: named.optional(),
        fields: z.record(z.string(), z.number().int().min(0).max(3)),
      }),
  }),

  projects: defineCollection({
    loader: md('projects'),
    schema: ({ image }) =>
      z.strictObject({
        status: z.enum(['running', 'next', 'done']),
        year: year.optional(),
        picture: z.union([named, image()]).optional(),
        order: z.number().optional(),
        links: z.record(z.string(), z.url()).default({}),
      }),
  }),

  articles: defineCollection({
    loader: md('articles'),
    schema: z.object({
      title: z.string().optional(),
      date: z.coerce.date().optional(),
      draft: z.boolean().default(false),
    }), // all optional: # Title and the date in the file's name are enough
  }),

  things: defineCollection({
    loader: md('things'),
    schema: z.strictObject({ title: z.string(), drawing: z.string() }),
  }),
};
