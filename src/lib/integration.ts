// То, для чего у Starlight нет настройки.
import { existsSync } from 'node:fs'
import { mkdir, rename } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AstroIntegration } from 'astro'

import { linksOf, sections } from '../sidebar.ts'
import { checkSite } from './check.ts'

/** Стоит в списке раньше Starlight, чтобы поиск проиндексировал уже окончательные адреса. */
export function docsSite(): AstroIntegration {
  return {
    name: 'docs-site',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('page', `import '/src/scripts/mermaid.ts';`)
      },
      'astro:build:done': async ({ dir }) => {
        const dist = fileURLToPath(dir)
        // Astro пишет страницу /guide/ в guide.html, а её адрес всегда был guide/index.html.
        for (const link of sections.flatMap(({ items }) => linksOf(items)).filter((url) => url.endsWith('/'))) {
          const folder = path.join(dist, link)
          const file = `${folder.replace(/\/$/, '')}.html`
          if (!existsSync(file)) continue
          await mkdir(folder, { recursive: true })
          await rename(file, path.join(folder, 'index.html'))
        }
        checkSite(dist)
      },
    },
  }
}
