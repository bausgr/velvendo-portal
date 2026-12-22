// Fills the test database with invented content before the browser tests
import '../setup-env.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { prisma, resetDb } from '../integration/db.js'

await resetDb()
mkdirSync('public/e2e', { recursive: true })
const picture = (colour: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="${colour}"/></svg>`
const images = []
for (const [fileName, colour] of [['one.svg', '#486'], ['two.svg', '#864']] as const) {
  writeFileSync(`public/e2e/${fileName}`, picture(colour))
  images.push(await prisma.image.create({ data: { fileName, url: `/e2e/${fileName}`, width: 300, height: 400 } }))
}

async function add(legacyName: string, slug: string, title: string, parentId?: string, isVisible = true) {
  const page = await prisma.page.create({
    data: {
      legacyName, slug, parentId, isVisible,
      translations: { create: ['el', 'en', 'fr', 'de'].map(locale => ({ locale, title: `${title} ${locale}`, body: '<p>Invented text.</p>' })) },
    },
  })
  return page.id
}

const culture = await add('politismos', 'politismos', 'Culture')
const group = await add('politismos-grammata', 'grammata', 'Letters', culture)
const item = await add('pol-grammata-test', 'test', 'Writer', group)
await add('pol-grammata-hidden', 'hidden', 'Hidden', group, false)
for (const [position, image] of images.entries()) await prisma.pageImage.create({ data: { pageId: item, imageId: image.id, position } })
await prisma.$disconnect()
