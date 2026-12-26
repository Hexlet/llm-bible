import { docsSchema } from '@astrojs/starlight/schema'
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

import { docsLoader } from './lib/pages.ts'

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: z.object({ seoTitle: z.string().optional() }) }),
  }),
  // Главная: docs/index.md — это только данные для src/pages/index.astro.
  home: defineCollection({
    loader: glob({ base: './docs', pattern: 'index.md' }),
    schema: z.object({
      description: z.string(),
      hero: z.object({
        name: z.string(),
        text: z.string(),
        tagline: z.string(),
        image: z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() }),
        actions: z.array(
          z.object({ theme: z.enum(['brand', 'alt']), text: z.string(), link: z.string() }),
        ),
      }),
      features: z.array(z.object({ title: z.string(), details: z.string(), link: z.string() })),
    }),
  }),
}
