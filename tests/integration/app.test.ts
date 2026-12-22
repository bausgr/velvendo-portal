import request from 'supertest'
import { beforeAll, describe, expect, it } from 'vitest'
import { createApp } from '../../src/create-app.js'
import { prisma, resetDb } from './db.js'

const app = createApp({ siteUrl: 'https://example.test' })
const get = (path: string) => request(app).get(path)

async function add(slug: string, parentId: string | undefined, extra: { isVisible?: boolean; title?: string; body?: string } = {}) {
  const { isVisible = true, title = slug, body = '' } = extra
  const page = await prisma.page.create({
    data: { slug, parentId, isVisible, legacyName: `${parentId ?? ''}-${slug}`, translations: { create: { locale: 'el', title, body } } },
  })
  return page.id
}

beforeAll(async () => {
  await resetDb()
  const nature = await add('fisi', undefined, { title: 'Φύση' })
  const gorge = await add('faraggi', nature)
  const falls = await add('katarraktes', gorge, { title: 'Falls <"&>', body: '<p><strong>water</strong></p>' })
  await add('hidden', gorge, { isVisible: false })
  const banner = await prisma.image.create({ data: { fileName: 'banner.gif', url: '/photos/banner.gif', width: 589, height: 666 } })
  await prisma.pageImage.create({ data: { pageId: nature, imageId: banner.id, position: 0 } })
  for (const [position, fileName] of ['a.jpg', 'b.jpg'].entries()) {
    const image = await prisma.image.create({ data: { fileName, url: `/photos/${fileName}`, width: 300, height: 400 } })
    await prisma.pageImage.create({ data: { pageId: falls, imageId: image.id, position } })
  }
})

describe('pages', () => {
  it('offers the four languages on the start page', async () => {
    const res = await get('/')
    expect(res.status).toBe(200)
    for (const locale of ['el', 'en', 'fr', 'de']) expect(res.text).toContain(`href="/${locale}/politismos"`)
  })

  it('renders a page with its text, photos and escaped title', async () => {
    const res = await get('/el/fisi/faraggi/katarraktes')
    expect(res.status).toBe(200)
    expect(res.text).toContain('<html lang="el">')
    expect(res.text).toContain('Falls &lt;&quot;&amp;&gt;')
    expect(res.text).not.toContain('Falls <"')
    expect(res.text).toContain('<p><strong>water</strong></p>')
    expect(res.text).toContain('src="/photos/a.jpg"')
    expect(res.text).toContain('data-viewer')
    expect(res.headers['cache-control']).toBe('public, max-age=0, s-maxage=3600')
  })

  it('describes each page to search engines with its title and text', async () => {
    const res = await get('/el/fisi/faraggi/katarraktes')
    expect(res.text).toContain('<meta name="description" content="water">')
    expect(res.text).toContain('<meta property="og:title" content="Falls &lt;&quot;&amp;&gt;">')
    expect(res.text).toContain('<meta property="og:description" content="water">')
    expect((await get('/el/fisi')).text).toContain('<meta name="description" content="Φύση">')
  })

  it('names the section banner for screen readers', async () => {
    expect((await get('/el/fisi')).text).toContain('src="/photos/banner.gif" width="589" height="666" alt="Φύση"')
  })

  it.each(['/', '/el/fisi', '/el/nope'])('signs %s with the copyright line', async (path) => {
    expect((await get(path)).text).toContain('© 2026 by Chris Vasdaris</footer>')
  })

  it('puts the copyright line once, under the left menu', async () => {
    const { text } = await get('/el/fisi/faraggi')
    expect(text.match(/©/g)).toHaveLength(1)
    expect(text.indexOf('©')).toBeLessThan(text.indexOf('<main'))
  })

  it('keeps the page when switching language and marks the address for search engines', async () => {
    const res = await get('/en/fisi/faraggi')
    expect(res.text).toContain('href="/de/fisi/faraggi"')
    expect(res.text).toContain('<link rel="canonical" href="https://example.test/en/fisi/faraggi">')
    expect(res.text).toContain('hreflang="fr" href="https://example.test/fr/fisi/faraggi"')
  })

  it('sends a bare language to the start page', async () => {
    const res = await get('/fr')
    expect([res.status, res.headers.location]).toEqual([302, '/'])
  })

  it.each(['/el/fisi/faraggi/hidden', '/el/nope', '/it/fisi', '/el/fisi/a/b/c', '/el/fisi/%2e%2e', '/el/fisi/%E0%A4%A'])(
    'answers %s with 404 or a client error', async (path) => {
      const res = await get(path)
      expect([400, 404]).toContain(res.status)
      expect(res.headers['cache-control'] ?? '').not.toContain('s-maxage')
    })

  it('lists only visible pages in the sitemap', async () => {
    const res = await get('/sitemap.xml')
    expect(res.text).toContain('<loc>https://example.test/de/fisi/faraggi/katarraktes</loc>')
    expect(res.text).not.toContain('hidden')
    expect((await get('/robots.txt')).text).toContain('Sitemap: https://example.test/sitemap.xml')
  })

  it('allows scripts only from this site', async () => {
    const csp = (await get('/')).headers['content-security-policy']!
    expect(csp).toContain("script-src 'self';")
    expect(csp).toContain('https://*.public.blob.vercel-storage.com')
  })
})
