import { satteri } from '@astrojs/markdown-satteri'
import sitemap from '@astrojs/sitemap'
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'

import { docsSite, sitemapAlias } from './src/lib/integration.ts'
import { docsHast, docsMdast } from './src/lib/markdown.ts'
import { sitemapItem } from './src/lib/sitemap.ts'
import { sections } from './src/sidebar.ts'
import { REPO_URL, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from './src/site.ts'

export default defineConfig({
  site: SITE_URL,
  publicDir: './docs/public',
  // Адреса без .html: /strategy/role лежит в strategy/role.html, /guide/ — в guide/index.html.
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  // Mermaid загружается по требованию: иначе dev-сервер найдёт его на первой диаграмме и перезагрузит страницу.
  vite: { optimizeDeps: { include: ['mermaid'] } },
  markdown: {
    processor: satteri({
      mdastPlugins: [docsMdast],
      hastPlugins: [docsHast],
      // Кавычки и тире в тексте уже расставлены.
      features: { smartPunctuation: false },
    }),
  },
  integrations: [
    docsSite(),
    starlight({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      locales: { root: { label: 'Русский', lang: 'ru' } },
      sidebar: sections.map(({ label, items }) => ({ label, items })),
      social: [{ icon: 'github', label: 'GitHub', href: REPO_URL }],
      editLink: { baseUrl: `${REPO_URL}/edit/main/` },
      components: {
        Footer: './src/components/Footer.astro',
        Sidebar: './src/components/Sidebar.astro',
        SocialIcons: './src/components/SocialIcons.astro',
      },
      customCss: ['./src/styles/site.css'],
      // Комментарий в первой строке примера — часть примера, а не имя файла.
      expressiveCode: { frames: { extractFileNameFromCode: false } },
      markdown: { processedDirs: ['./docs'] },
      routeMiddleware: './src/routeData.ts',
    }),
    sitemap({ serialize: sitemapItem }),
    sitemapAlias(),
  ],
})
