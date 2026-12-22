import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { prisma } from '../../src/db.js'
import { LOCALES } from '../../src/shared/locales.js'
import { LOGO_FILE } from '../../src/shared/types.js'
import { imageSize } from './images.js'
import type { LegacySite } from './parse.js'
import type { Store } from './storage.js'

export interface SaveResult {
  pages: number
  images: number
  hidden: string[]
}

export async function saveSite(site: LegacySite, root: string, store: Store): Promise<SaveResult> {
  const photos = [...new Set(site.pages.flatMap(p => p.images))]
  const sources = [
    ...photos.map(fileName => ({ fileName, path: join(root, 'images/velvendo', fileName) })),
    { fileName: LOGO_FILE, path: join(root, 'images', LOGO_FILE) },
  ]
  const fileNames = sources.map(s => s.fileName)
  const known = new Map((await prisma.image.findMany()).map(i => [i.fileName, i.url]))

  // Files first: uploads are slow and must not sit inside the database transaction
  const images: { fileName: string; url: string; width: number; height: number }[] = []
  for (const { fileName, path } of sources) {
    const stored = known.get(fileName)
    const url = stored?.startsWith('https://') ? stored : await store(path, fileName)
    images.push({ fileName, url, ...imageSize(await readFile(path)) })
  }

  await prisma.$transaction(async (tx) => {
    await tx.page.deleteMany({ where: { legacyName: { notIn: site.pages.map(p => p.name) } } })
    await tx.pageImage.deleteMany()
    await tx.image.deleteMany({ where: { fileName: { notIn: fileNames } } })

    const imageIds = new Map<string, string>()
    for (const image of images) {
      const row = await tx.image.upsert({ where: { fileName: image.fileName }, create: image, update: image })
      imageIds.set(image.fileName, row.id)
    }

    // Parents before children, so their ids exist
    const pageIds = new Map<string, string>()
    const depth = (name: string) => name.split('-').length
    for (const page of [...site.pages].sort((a, b) => depth(a.name) - depth(b.name))) {
      const data = {
        parentId: page.parent ? pageIds.get(page.parent)! : null,
        slug: page.slug,
        sortOrder: page.order,
        isVisible: page.visible,
      }
      const row = await tx.page.upsert({ where: { legacyName: page.name }, create: { ...data, legacyName: page.name }, update: data })
      pageIds.set(page.name, row.id)

      for (const locale of LOCALES) {
        const text = { title: page.titles[locale], body: page.bodies[locale] }
        await tx.pageTranslation.upsert({
          where: { pageId_locale: { pageId: row.id, locale } },
          create: { pageId: row.id, locale, ...text },
          update: text,
        })
      }
      await tx.pageImage.createMany({ data: page.images.map((file, position) => ({ pageId: row.id, imageId: imageIds.get(file)!, position })) })
    }
  }, { timeout: 600_000 })

  return { pages: site.pages.length, images: photos.length, hidden: site.pages.filter(p => !p.visible).map(p => p.name) }
}
