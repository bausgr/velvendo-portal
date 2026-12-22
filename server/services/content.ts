import type { Locale } from '../../shared/locales'
import type { NavItem, PageView } from '../../shared/types'
import { prisma } from '../utils/prisma'

/** The requested language, with Greek wherever it has nothing. */
function pick(translations: { locale: string; title: string; body: string }[], locale: Locale) {
  const own = translations.find(t => t.locale === locale)
  const greek = translations.find(t => t.locale === 'el')
  return { title: own?.title || greek?.title || '', body: own?.body || greek?.body || '' }
}

/** Null when the path leads nowhere or to a hidden page. */
export async function getPage(locale: Locale, slugs: string[]): Promise<PageView | null> {
  // The whole tree is about a hundred rows, so one query is enough for the page and its menus
  const pages = await prisma.page.findMany({
    where: { isVisible: true },
    orderBy: { sortOrder: 'asc' },
    include: { translations: { where: { locale: { in: [locale, 'el'] } } } },
  })
  const children = (parentId: string | null) => pages.filter(p => p.parentId === parentId)

  const trail: (typeof pages)[number][] = []
  for (const slug of slugs) {
    const next = children(trail.at(-1)?.id ?? null).find(p => p.slug === slug)
    if (!next) return null
    trail.push(next)
  }
  const [section, group] = trail
  const current = trail.at(-1)
  if (!section || !current) return null

  const nav = (parentId: string | null, prefix: string[], depth: number): NavItem[] =>
    children(parentId).map(p => ({
      title: pick(p.translations, locale).title,
      path: [...prefix, p.slug].join('/'),
      current: trail[depth]?.id === p.id,
    }))

  const images = await prisma.pageImage.findMany({ where: { pageId: current.id }, orderBy: { position: 'asc' }, include: { image: true } })

  return {
    ...pick(current.translations, locale),
    images: images.map(({ image }) => ({ url: image.url, width: image.width, height: image.height })),
    sectionSlug: section.slug,
    sections: nav(null, [], 0),
    groups: nav(section.id, [section.slug], 1),
    items: group ? nav(group.id, [section.slug, group.slug], 2) : [],
  }
}
