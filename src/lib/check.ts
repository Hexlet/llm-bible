// Проверки готового сайта. Сборка падает, если на странице есть битая внутренняя ссылка или якорь,
// страницы нет в меню или у неё нет своих title и description.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { SITE_DESCRIPTION } from '../site.ts'
import { sectionOf } from '../sidebar.ts'

const decode = (text: string) =>
  text.replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** Файл, который GitHub Pages отдаст по адресу: /guide/ → guide/index.html, /strategy/role → strategy/role.html. */
function fileOf(dist: string, url: string) {
  const file = path.join(dist, decodeURI(url))
  const candidates = url.endsWith('/') ? [path.join(file, 'index.html')] : [`${file}.html`, file]
  return candidates.find((name) => statSync(name, { throwIfNoEntry: false })?.isFile())
}

export function checkSite(dist: string) {
  const errors: string[] = []
  const seen = { title: new Map<string, string>(), description: new Map<string, string>() }
  const anchors = new Map<string, Set<string>>()

  const anchorsOf = (file: string) => {
    let ids = anchors.get(file)
    if (!ids) {
      ids = new Set([...readFileSync(file, 'utf8').matchAll(/ id="([^"]+)"/g)].map((match) => decode(match[1] ?? '')))
      anchors.set(file, ids)
    }
    return ids
  }

  const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'))
  for (const page of pages.toSorted()) {
    const html = readFileSync(path.join(dist, page), 'utf8')
    const links = [...html.matchAll(/<a [^>]*?href="((?:\/|#)[^"]*)"/g)].map((match) => decode(match[1] ?? ''))
    for (const link of new Set(links)) {
      const [target = '', hash] = link.split('#', 2)
      const file = target ? fileOf(dist, target) : path.join(dist, page)
      if (!file) errors.push(`${page}: битая ссылка ${link}`)
      else if (hash && file.endsWith('.html') && !anchorsOf(file).has(decodeURIComponent(hash))) {
        errors.push(`${page}: нет якоря ${decodeURI(link)}`)
      }
    }
    // Блок «:::», который сайт не понял, остался бы в тексте как есть.
    if (/<p>\s*:::/.test(html)) errors.push(`${page}: незакрытый или неизвестный блок «:::»`)
    if (page === '404.html') continue

    const url = `/${page.replace(/\.html$/, '')}`.replace(/(^|\/)index$/, '$1')
    if (url !== '/' && !sectionOf(url)) errors.push(`${page}: страницы нет в меню src/sidebar.ts`)

    const meta = {
      title: /<title>(.*?)<\/title>/s.exec(html)?.[1],
      description: /<meta name="description" content="([^"]*)"/.exec(html)?.[1],
    }
    if (!meta.description || decode(meta.description) === SITE_DESCRIPTION) {
      errors.push(`${page}: нет description во frontmatter`)
      continue
    }
    for (const key of ['title', 'description'] as const) {
      const value = meta[key] ?? ''
      const other = seen[key].get(value)
      if (other) errors.push(`${page}: ${key} совпадает с ${other}`)
      else seen[key].set(value, page)
    }
  }
  if (errors.length > 0) throw new Error(`Проверка сайта:\n${errors.join('\n')}`)
}
