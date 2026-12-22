import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { LegacyPage, LegacySite } from '../../scripts/import/parse.js'
import { saveSite } from '../../scripts/import/save.js'
import { localStore, type Store } from '../../scripts/import/storage.js'
import { prisma, resetDb } from './db.js'

const texts = (v: string) => ({ el: v, en: v, fr: v, de: v })
const page = (name: string, extra: Partial<LegacyPage> = {}): LegacyPage => ({
  name, parent: null, slug: name, order: 0, titles: texts(name), bodies: texts(''), images: [], visible: true, ...extra,
})
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 1, 0x90, 1, 0x2c, 1, 1, 0x11, 0])

let root: string
const uploaded: string[] = []
const store: Store = async (_path, fileName) => {
  uploaded.push(fileName)
  return `https://blob.test/${fileName}`
}
const site = (pages: LegacyPage[]): LegacySite => ({ pages, missingImages: [], warnings: [] })
const full = () => site([
  page('a-b', { parent: 'a', slug: 'b', images: ['1 .JPG', '2.jpg'], visible: true }),
  page('a'),
  page('z', { visible: false }),
])
const counts = async () => [await prisma.page.count(), await prisma.pageTranslation.count(), await prisma.image.count(), await prisma.pageImage.count()]

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'legacy-'))
  mkdirSync(join(root, 'images/velvendo'), { recursive: true })
  for (const f of ['1 .JPG', '2.jpg']) writeFileSync(join(root, 'images/velvendo', f), jpeg)
  writeFileSync(join(root, 'images/logo_1st_screen.gif'), Buffer.from('GIF89a\xaf\x03\xcb\x00', 'latin1'))
})
afterAll(() => rmSync(root, { recursive: true, force: true }))
beforeEach(async () => {
  uploaded.length = 0
  await resetDb()
})

describe('saveSite', () => {
  it('builds the tree with sizes and reports hidden pages', async () => {
    const result = await saveSite(full(), root, store)
    expect(result).toEqual({ pages: 3, images: 2, hidden: ['z'] })
    const child = await prisma.page.findUniqueOrThrow({ where: { legacyName: 'a-b' }, include: { parent: true, images: { include: { image: true }, orderBy: { position: 'asc' } } } })
    expect(child.parent?.legacyName).toBe('a')
    expect(child.images.map(i => [i.image.fileName, i.image.width, i.image.height])).toEqual([['1 .JPG', 300, 400], ['2.jpg', 300, 400]])
  })

  it('gives the same row counts when run twice, without uploading again', async () => {
    await saveSite(full(), root, store)
    const first = await counts()
    await saveSite(full(), root, store)
    expect(await counts()).toEqual(first)
    expect(uploaded).toEqual(['1 .JPG', '2.jpg', 'logo_1st_screen.gif'])
  })

  it('unlinks a removed photo and deletes a removed page', async () => {
    await saveSite(full(), root, store)
    await saveSite(site([page('a'), page('a-b', { parent: 'a', slug: 'b', images: ['2.jpg'] })]), root, store)
    expect(await counts()).toEqual([2, 8, 2, 1])
  })
})

describe('localStore', () => {
  it('copies the photo and encodes spaces in its URL', async () => {
    const target = join(root, 'public-photos')
    const url = await localStore(target)(join(root, 'images/velvendo/1 .JPG'), '1 .JPG')
    expect(url).toBe('/photos/1%20.JPG')
    expect(existsSync(join(target, '1 .JPG'))).toBe(true)
  })
})
