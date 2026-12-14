import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Insights articles: src/content/insights/<lang>/<slug>.md.
// The same file name in en/, zh/ and de/ marks translations of one article.
const insights = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    /** One or two sentences: used as the lead, meta description and in llms.txt. */
    description: z.string(),
    /** First publication date (YYYY-MM-DD). */
    date: z.coerce.date(),
    /** Last substantive update, shown as "Updated" and used as dateModified. */
    updated: z.coerce.date().optional(),
    /** The core service the article relates to; drives the tag and the closing CTA. */
    service: z.enum(['retail', 'analytics', 'compliance']),
    /** 3 to 5 short answers shown at the top ("In brief"). Answer-first helps readers and AI engines. */
    summary: z.array(z.string()).default([]),
    /** Official sources the article relies on (laws, authority pages). Listed at the end and as citations. */
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })).default([]),
    /** Drafts build in `astro dev` only, never in production. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { insights };
