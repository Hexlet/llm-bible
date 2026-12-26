// Превращает Markdown глав в страницы сайта: ссылки на файлы становятся адресами,
// блоки ```mermaid — диаграммами, а якоря заголовков остаются такими, какими были всегда.
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { satteri } from '@astrojs/markdown-satteri'
import { slugify } from '@mdit-vue/shared'

import { urlOf } from './pages.ts'

type Plugins = NonNullable<Parameters<typeof satteri>[0]>
type MdastPlugin = NonNullable<Plugins['mdastPlugins']>[number]
type HastPlugin = NonNullable<Plugins['hastPlugins']>[number]

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '&#10;')

/** Битые ссылки ловит сборка, см. check.ts. */
export function resolveLink(url: string, file: string) {
  if (/^[a-z][a-z\d+.-]*:/i.test(url)) return url
  const [target = '', hash] = url.split('#', 2)
  // В якорях «й» и «ё» теряют надстрочные знаки, поэтому и в ссылках тоже.
  const anchor = hash === undefined ? '' : `#${decodeURI(hash).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')}`
  if (!/\.mdx?$/.test(target)) return target + anchor
  const absolute = target.startsWith('/')
    ? path.join('docs', target)
    : path.relative('.', path.resolve(path.dirname(file), decodeURI(target)))
  return urlOf(absolute) + anchor
}

const chapter = (fileURL: URL | undefined) => {
  const file = fileURL && fileURLToPath(fileURL)
  return file && path.relative('docs', file).startsWith('..') ? undefined : file
}

export const docsMdast: MdastPlugin = ({ fileURL }) => {
  const file = chapter(fileURL)
  if (!file) return undefined
  let titled = false
  let opened = false
  return {
    name: 'docs',
    link(node, ctx) {
      const url = resolveLink(node.url, file)
      if (url !== node.url) ctx.setProperty(node, 'url', url)
    },
    code(node, ctx) {
      if (node.lang !== 'mermaid') return
      ctx.replaceNode(node, {
        type: 'html',
        value: `<mermaid-diagram class="not-content" code="${escapeHtml(node.value)}"></mermaid-diagram>`,
      })
    },
    // «::: details Заголовок» … «:::» — сворачиваемый блок. Строки отделяются пустыми.
    paragraph(node, ctx) {
      const text = ctx.textContent(node).trim()
      const title = /^:::\s*details\s+(.+)$/.exec(text)?.[1]
      if (title) {
        opened = true
        ctx.replaceNode(node, { type: 'html', value: `<details><summary>${escapeHtml(title)}</summary>` })
      } else if (opened && text === ':::') {
        opened = false
        ctx.replaceNode(node, { type: 'html', value: '</details>' })
      }
    },
    // Заголовок страницы Starlight выводит сам.
    heading(node, ctx) {
      if (node.depth !== 1 || titled) return
      titled = true
      ctx.removeNode(node)
    },
  }
}

export const docsHast: HastPlugin = ({ fileURL }) => {
  if (!chapter(fileURL)) return undefined
  const used = new Set<string>()
  return {
    name: 'docs-heading-ids',
    element: {
      filter: ['h2', 'h3', 'h4', 'h5', 'h6'],
      visit(node, ctx) {
        // «## Заголовок {#anchor}» задаёт якорь вручную.
        const last = node.children.at(-1)
        const custom = last?.type === 'text' ? /\s*\{#([^}\s]+)\}\s*$/.exec(last.value) : null
        if (custom && last?.type === 'text') {
          ctx.setProperty(last, 'value', last.value.slice(0, custom.index))
        }
        const slug = custom?.[1] ?? slugify(ctx.textContent(node).trim())
        let id = slug
        for (let n = 1; used.has(id); n++) id = `${slug}-${n}`
        used.add(id)
        ctx.setProperty(node, 'id', id)
      },
    },
  }
}
