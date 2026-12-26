// Разметка schema.org: главная — это книга, глава — статья в ней.
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../site.ts'

export interface StructuredPage {
  url: string
  title: string
  description: string
  image: string
  section?: { label: string; link: string } | undefined // У главной раздела нет.
  modified?: Date | undefined
}

export function structuredData({ url, title, description, image, section, modified }: StructuredPage) {
  const home = `${SITE_URL}/`
  const author = { '@type': 'Organization', name: 'Хекслет', url: 'https://ru.hexlet.io/' }
  const book = {
    '@type': 'Book',
    '@id': `${home}#book`,
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: home,
    inLanguage: 'ru',
    bookFormat: 'https://schema.org/EBook',
    isAccessibleForFree: true,
    author,
    publisher: author,
    image,
  }
  if (url === home) return { '@context': 'https://schema.org', '@graph': [{ ...book, description }] }

  const crumbs = [
    { name: SITE_TITLE, item: home },
    ...(section && SITE_URL + section.link !== url ? [{ name: section.label, item: SITE_URL + section.link }] : []),
    { name: title, item: url },
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        inLanguage: 'ru',
        image,
        author,
        publisher: author,
        dateModified: modified?.toISOString(),
        isPartOf: { '@id': book['@id'] },
      },
      book,
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
      },
    ],
  }
}

/** JSON для элемента script: текст вида </script> не должен его закрыть. */
export const jsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')
