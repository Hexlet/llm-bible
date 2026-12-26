import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

import { type HeadTag, replaceMetadata } from './lib/head.ts'
import { chapterOf, modifiedAt, urlOf } from './lib/pages.ts'
import { linksOf, sectionOf, sections } from './sidebar.ts'
import { SITE_TITLE } from './site.ts'

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute
  if (route.id === '404') return
  // Главную собирает src/pages/index.astro, у неё нет главы в docs/.
  const file = chapterOf(route.entry)
  const path = file ? urlOf(file) : '/'
  const { title, seoTitle = title, description } = route.entry.data

  route.head = replaceMetadata(route.head as HeadTag[], {
    path,
    title: file ? seoTitle : SITE_TITLE,
    description,
  }) as typeof route.head
  route.lastUpdated = file ? modifiedAt(file) : undefined

  // Боковое меню и переходы «Назад» и «Дальше» — только своего раздела.
  const section = sectionOf(path)
  if (section) {
    const group = route.sidebar[sections.indexOf(section)]
    if (group?.type === 'group') route.sidebar = group.entries
    const own = linksOf(section.items)
    const { prev, next } = route.pagination
    route.pagination = {
      prev: prev && own.includes(prev.href) ? prev : undefined,
      next: next && own.includes(next.href) ? next : undefined,
    }
  }
})
