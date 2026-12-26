// Страницы сайта: файлы docs/**/*.md, их адреса и даты.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { glob, type Loader } from 'astro/loaders'

/** docs/guide/index.md → /guide/, docs/strategy/role.md → /strategy/role */
export function urlOf(file: string) {
  return `/${path.relative('docs', file).replace(/\.mdx?$/, '')}`.replace(/\/index$/, '/')
}

/** Файл главы, если страница собрана из неё. */
export const chapterOf = ({ filePath }: { filePath?: string }) =>
  filePath?.startsWith('docs/') ? filePath : undefined

export function headingOf(markdown: string) {
  return /^# +(.+?)\s*$/m.exec(markdown)?.[1]?.replace(/[`*]/g, '')
}

/** Starlight берёт заголовок из frontmatter, а в главах он стоит после «#». */
export function docsLoader(): Loader {
  const chapters = glob({
    base: './docs',
    // Главную собирает src/pages/index.astro, а research — рабочие подборки источников для авторов.
    pattern: ['**/*.{md,mdx}', '!index.md', '!research/**'],
    generateId: ({ entry }) => urlOf(`docs/${entry}`).slice(1).replace(/\/$/, ''),
  })
  return {
    name: 'docs-loader',
    load: (context) =>
      chapters.load({
        ...context,
        parseData: (props) => {
          const heading = props.filePath && headingOf(readFileSync(props.filePath, 'utf8'))
          if (!heading) throw new Error(`${props.filePath}: нет заголовка первого уровня`)
          // title из frontmatter — заголовок для поисковой выдачи, он бывает подробнее.
          const { title: seoTitle = heading } = props.data
          return context.parseData({ ...props, data: { ...props.data, title: heading, seoTitle } })
        },
      }),
  }
}

let dates: Map<string, Date> | undefined

/** Дата последнего коммита, который менял файл. */
export function modifiedAt(file: string) {
  if (!dates) {
    dates = new Map()
    const args = ['-c', 'core.quotePath=false', 'log', '--format=t:%ct', '--name-only', '--', 'docs']
    const log = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    let date = new Date(0)
    for (const line of (log.stdout ?? '').split('\n')) {
      if (line.startsWith('t:')) date = new Date(Number(line.slice(2)) * 1000)
      else if (line && !dates.has(line)) dates.set(line, date)
    }
  }
  return dates.get(file)
}
