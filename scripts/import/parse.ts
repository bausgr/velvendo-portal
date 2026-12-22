import { readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { LOCALES, type Locale } from '../../src/shared/locales.js'
import { cleanBody, extractBody, extractMenu, hasTextBlock } from './html.js'
import { SECTION_TITLES } from './sections.js'
import { parentOf, slugOf } from './tree.js'

export interface LegacyPage {
  name: string
  parent: string | null
  slug: string
  order: number
  titles: Record<Locale, string>
  bodies: Record<Locale, string>
  /** File names in images/velvendo, as spelled on disk */
  images: string[]
  visible: boolean
}

export interface LegacySite {
  pages: LegacyPage[]
  missingImages: string[]
  warnings: string[]
}

const FOLDERS: Record<Locale, string> = { el: 'gr', en: 'en', fr: 'fr', de: 'de' }

/** Main photo first, then the slideshow list. */
function imageRefs(html: string): string[] {
  const source = html.replace(/<!--[\s\S]*?-->/g, '')
  const main = [...source.matchAll(/<img\b[^>]*>/gi)]
    .filter(m => /name="show"/i.test(m[0]))
    .map(m => m[0].match(/src="([^"]*)"/i)?.[1] ?? '')
  const options = [...source.matchAll(/<option value="([^"]*)"/gi)].map(m => m[1]!)
  return [...main, ...options].map(src => posix.basename(src)).filter(name => name && !name.startsWith('sample_'))
}

function bannerRefs(html: string): string[] {
  return [...html.matchAll(/<img\b[^>]*src="\.\.\/images\/velvendo\/([^"]+\.gif)"/gi)].map(m => m[1]!)
}

function mostCommon(values: string[]): string | undefined {
  const count = new Map<string, number>()
  for (const v of values) count.set(v, (count.get(v) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0]
}

export async function parseSite(root: string): Promise<LegacySite> {
  const names = readdirSync(join(root, 'gr')).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)).sort()
  const all = new Set(names)
  const parents = new Map(names.map(n => [n, parentOf(n, all)]))
  const onDisk = new Map(readdirSync(join(root, 'images/velvendo')).map(f => [f.toLowerCase(), f]))
  const missing = new Set<string>()
  const warnings: string[] = []

  const html = new Map<string, string>()
  const titles = new Map<string, string[]>()
  const greekMenus: string[][] = []
  for (const locale of LOCALES) {
    for (const name of names) {
      const page = readFileSync(join(root, FOLDERS[locale], `${name}.html`), 'utf8')
      html.set(`${locale}/${name}`, page)
      const menu = extractMenu(page, name)
      for (const entry of menu) {
        const key = `${locale}/${entry.name}`
        if (entry.title) titles.set(key, [...(titles.get(key) ?? []), entry.title])
      }
      if (locale === 'el') greekMenus.push(menu.map(e => e.name))
    }
  }

  // Sibling order: the Greek menu that lists the most of them
  const order = new Map<string, number>(Object.keys(SECTION_TITLES).map((n, i) => [n, i]))
  for (const parent of new Set(parents.values())) {
    if (parent === null) continue
    const siblings = names.filter(n => parents.get(n) === parent)
    const listed = greekMenus
      .map(menu => [...new Set(menu.filter(n => parents.get(n) === parent))])
      .sort((a, b) => b.length - a.length)[0] ?? []
    const unlisted = siblings.filter(n => !listed.includes(n))
    for (const n of unlisted) warnings.push(`${n}: not in any menu, placed last`)
    ;[...listed, ...unlisted].forEach((n, i) => order.set(n, i))
  }

  const pages = names.map((name): LegacyPage => {
    const parent = parents.get(name)!
    const titleIn = (locale: Locale): string => {
      const found = SECTION_TITLES[name]?.[locale] ?? mostCommon(titles.get(`${locale}/${name}`) ?? [])
      if (found) return found
      warnings.push(`${name}: no ${locale} title`)
      return locale === 'el' ? name : titleIn('el')
    }
    const refs = LOCALES.flatMap(l => imageRefs(html.get(`${l}/${name}`)!))
    // A section page shows a banner GIF, not always named like the page (fisi uses fysi.gif)
    if (parent === null) refs.unshift(...bannerRefs(html.get(`el/${name}`)!))
    const images = new Set<string>()
    for (const ref of refs) {
      const file = onDisk.get(ref.toLowerCase())
      if (file) images.add(file)
      else missing.add(ref)
    }
    return {
      name,
      parent,
      slug: slugOf(name, parent),
      order: order.get(name) ?? 0,
      titles: Object.fromEntries(LOCALES.map(l => [l, titleIn(l)])) as Record<Locale, string>,
      bodies: Object.fromEntries(LOCALES.map(l => {
        const source = html.get(`${l}/${name}`)!
        const body = cleanBody(extractBody(source))
        if (!body && hasTextBlock(source)) warnings.push(`${l}/${name}: text block without text`)
        return [l, body]
      })) as Record<Locale, string>,
      images: [...images],
      visible: false,
    }
  })

  // Deepest pages first, so a parent sees its children's visibility
  const byName = new Map(pages.map(p => [p.name, p]))
  for (const page of [...pages].sort((a, b) => b.name.split('-').length - a.name.split('-').length)) {
    page.visible ||= page.images.length > 0 || Object.values(page.bodies).some(Boolean)
    if (page.visible && page.parent) byName.get(page.parent)!.visible = true
  }

  return { pages, missingImages: [...missing], warnings }
}
