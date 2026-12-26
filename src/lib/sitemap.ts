import { existsSync } from 'node:fs'

import { SITE_URL } from '../site.ts'
import { modifiedAt } from './pages.ts'

/** Окончательный адрес страницы и дата последней правки: сам плагин их не знает. */
export function sitemapItem({ url }: { url: string }) {
  const path = url.slice(SITE_URL.length).replace(/^\/|\/$|\.html$/g, '')
  const index = ['docs', path, 'index.md'].filter(Boolean).join('/')
  const isIndex = existsSync(index)
  const file = isIndex ? index : ['md', 'mdx'].map((type) => `docs/${path}.${type}`).find((name) => existsSync(name))
  return {
    url: `${SITE_URL}/${path}${isIndex && path ? '/' : ''}`,
    lastmod: file && modifiedAt(file)?.toISOString(),
  }
}
