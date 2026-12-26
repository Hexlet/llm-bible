// Метаданные страницы для поиска и превью в соцсетях. Заменяют те, что пишет Starlight.
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../site.ts'

export interface HeadTag {
  tag: 'title' | 'base' | 'link' | 'style' | 'meta' | 'script' | 'noscript' | 'template'
  attrs?: Record<string, string | boolean | undefined>
  content?: string
}

export interface PageMeta {
  path: string // Адрес от корня сайта; у главной «/».
  title: string
  description?: string | undefined
}

const isOurs = ({ tag, attrs = {} }: HeadTag) =>
  tag === 'title' ||
  (tag === 'link' && attrs.rel === 'canonical') ||
  (tag === 'meta' && /^(description$|og:|twitter:)/.test(String(attrs.name ?? attrs.property ?? '')))

export function replaceMetadata(head: HeadTag[], { path, title, description }: PageMeta): HeadTag[] {
  const url = SITE_URL + path
  const text = description || SITE_DESCRIPTION
  const properties = {
    'og:type': 'website',
    'og:site_name': SITE_TITLE,
    'og:locale': 'ru_RU',
    'og:image': `${SITE_URL}/images/og-cover.jpg`,
    'og:image:width': '960',
    'og:image:height': '960',
    'og:url': url,
    'og:title': title,
    'og:description': text,
  }
  return [
    { tag: 'title', content: title === SITE_TITLE ? title : `${title} | ${SITE_TITLE}` },
    ...head.filter((tag) => !isOurs(tag)),
    { tag: 'meta', attrs: { name: 'description', content: text } },
    { tag: 'link', attrs: { rel: 'canonical', href: url } },
    ...Object.entries(properties).map(
      ([property, content]): HeadTag => ({ tag: 'meta', attrs: { property, content } }),
    ),
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary' } },
  ]
}
