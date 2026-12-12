import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/**
 * Posts are page bundles: src/content/posts/<folder>/index.md
 * The public URL comes from `slug` in front matter, not the folder name, so a
 * post can be renamed on disk without breaking links. URLs are load-bearing
 * (they have been public since 2020) — never change an existing slug.
 */
const posts = defineCollection({
  loader: glob({
    base: './src/content/posts',
    pattern: '**/index.md',
    generateId: ({ data }) => String(data.slug),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      subtitle: z.string().optional(),
      /** original publication URL; recorded for provenance, never rendered */
      source: z.string().optional(),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase words separated by dashes'),
      pubDate: z.coerce.date(),
      updated: z.coerce.date().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverCaption: z.string().optional(),
      /** render the cover caption in monospace, for captions that are code */
      coverCaptionMono: z.boolean().default(false),
      /** set false for list/OG-only covers that should not open the article */
      coverInArticle: z.boolean().default(true),
      draft: z.boolean().default(false),
    }),
});

export const collections = { posts };
