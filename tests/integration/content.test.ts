import { beforeEach, describe, expect, it } from 'vitest'
import { getPage } from '../../src/services/content.js'
import { prisma, resetDb } from './db.js'

interface Seed { slug: string; parentId?: string; sortOrder?: number; isVisible?: boolean; el: string; en?: string; body?: string }

async function add({ slug, parentId, sortOrder = 0, isVisible = true, el, en = `${el} EN`, body = '' }: Seed): Promise<string> {
  const page = await prisma.page.create({
    data: {
      slug, parentId, sortOrder, isVisible, legacyName: `${parentId ?? ''}-${slug}`,
      translations: { create: [{ locale: 'el', title: el, body }, { locale: 'en', title: en, body: '' }] },
    },
  })
  return page.id
}

beforeEach(async () => {
  await resetDb()
  const nature = await add({ slug: 'fisi', el: 'Φύση' })
  await add({ slug: 'ktiria', el: 'Κτίρια', sortOrder: 1 })
  const lake = await add({ slug: 'limni', parentId: nature, sortOrder: 1, el: 'Λίμνη' })
  const gorge = await add({ slug: 'faraggi', parentId: nature, sortOrder: 0, el: 'Φαράγγι' })
  const falls = await add({ slug: 'katarraktes', parentId: gorge, el: 'Καταρράκτες', body: '<p>νερό</p>' })
  await add({ slug: 'hidden', parentId: gorge, isVisible: false, el: 'Κρυφό' })
  await add({ slug: 'poylia', parentId: lake, el: 'Πουλιά' })
  const image = await prisma.image.create({ data: { fileName: 'a.jpg', url: '/photos/a.jpg', width: 300, height: 400 } })
  await prisma.pageImage.create({ data: { pageId: falls, imageId: image.id, position: 0 } })
})

describe('getPage', () => {
  it('returns the page with menus in order and the current entries marked', async () => {
    const view = await getPage('el', ['fisi', 'faraggi', 'katarraktes'])
    expect(view).toEqual({
      title: 'Καταρράκτες',
      body: '<p>νερό</p>',
      images: [{ url: '/photos/a.jpg', width: 300, height: 400 }],
      sectionSlug: 'fisi',
      sections: [{ title: 'Φύση', path: 'fisi', current: true }, { title: 'Κτίρια', path: 'ktiria', current: false }],
      groups: [{ title: 'Φαράγγι', path: 'fisi/faraggi', current: true }, { title: 'Λίμνη', path: 'fisi/limni', current: false }],
      items: [{ title: 'Καταρράκτες', path: 'fisi/faraggi/katarraktes', current: true }],
    })
  })

  it('has no items on a section page', async () => {
    const view = await getPage('el', ['fisi'])
    expect([view?.groups.length, view?.items]).toEqual([2, []])
  })

  it('falls back to Greek when a text is missing', async () => {
    const view = await getPage('en', ['fisi', 'faraggi', 'katarraktes'])
    expect([view?.title, view?.body]).toEqual(['Καταρράκτες EN', '<p>νερό</p>'])
    expect((await getPage('fr', ['fisi']))?.title).toBe('Φύση')
  })

  it('returns null for a hidden or unknown page', async () => {
    expect(await getPage('el', ['fisi', 'faraggi', 'hidden'])).toBeNull()
    expect(await getPage('el', ['fisi', 'nope'])).toBeNull()
    expect(await getPage('el', [])).toBeNull()
  })
})
