// Меню сайта. У каждого раздела своё боковое меню, а в шапке стоят ссылки на разделы.
// Новая страница добавляется сюда, иначе сборка упадёт: в меню её было бы не найти.
export type MenuItem = { label: string; link: string } | { label: string; collapsed?: boolean; items: MenuItem[] }

export interface Section {
  label: string
  link: string
  items: MenuItem[]
}

export const sections: Section[] = [
  {
    label: 'Руководство',
    link: '/guide/',
    items: [
      { label: 'Оглавление руководства', link: '/guide/' },
      { label: 'Письмо по итогам встречи', link: '/guide/meeting' },
      { label: 'Отчёт по обращениям клиентов', link: '/guide/support' },
      { label: 'Основы', link: '/basics/' },
      {
        label: 'Устройство моделей',
        items: [
          { label: 'Токены, внимание, генерация', link: '/models/' },
          { label: 'Рассуждение', link: '/reasoning/' },
          { label: 'Агенты: как они устроены', link: '/agent-basics/' },
          { label: 'Токены и экономика', link: '/tokens/' },
          { label: 'Выбор модели и где смотреть', link: '/choosing/' },
        ],
      },
      { label: 'Постановка задач и работа с моделью', link: '/prompting/' },
      { label: 'Информация, исследования и данные', link: '/information/' },
      { label: 'Создание материалов', link: '/creation/' },
      { label: 'Качество и оценка результата', link: '/quality/' },
      { label: 'Данные, безопасность и право', link: '/safety/' },
      { label: 'Ассистенты и расширения', link: '/assistants/' },
      {
        label: 'Ветки',
        items: [
          { label: 'Автоматизация', link: '/automation/' },
          { label: 'Агенты на практике', link: '/agents/' },
          { label: 'Вайбкодинг', link: '/vibecoding/' },
        ],
      },
      { label: 'Внедрение в работе и команде', link: '/adoption/' },
      { label: 'Сценарии по профессиям', link: '/roles/' },
    ],
  },
  {
    label: 'Инструменты',
    link: '/tools/',
    items: [
      { label: 'Все инструменты', link: '/tools/' },
    ],
  },
  {
    label: 'Приёмы',
    link: '/techniques/',
    items: [
      { label: 'Каталог приёмов', link: '/techniques/' },
    ],
  },
  {
    label: 'Глоссарий',
    link: '/glossary',
    items: [
      { label: 'Глоссарий', link: '/glossary' },
    ],
  },
]

export const linksOf = (items: MenuItem[]): string[] =>
  items.flatMap((item) => ('link' in item ? [item.link] : linksOf(item.items)))

/** Раздел, в меню которого есть страница. */
export const sectionOf = (path: string) => sections.find(({ items }) => linksOf(items).includes(path))
