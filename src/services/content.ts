import type { Locale } from '../shared/locales.js'
import { LOGO_FILE, type NavItem, type PageView } from '../shared/types.js'
import { prisma } from '../db.js'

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

export async function getLogoUrl(): Promise<string | null> {
  return (await prisma.image.findUnique({ where: { fileName: LOGO_FILE } }))?.url ?? null
}

/** Paths of every visible page, without the language prefix. */
export async function listPaths(): Promise<string[]> {
  const pages = await prisma.page.findMany({ where: { isVisible: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, parentId: true, slug: true } })
  const walk = (parentId: string | null, prefix: string): string[] =>
    pages.filter(p => p.parentId === parentId).flatMap(p => [prefix + p.slug, ...walk(p.id, `${prefix}${p.slug}/`)])
  return walk(null, '')
}
