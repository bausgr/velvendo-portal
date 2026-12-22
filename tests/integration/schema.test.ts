import { beforeEach, describe, expect, it } from 'vitest'
import { prisma, resetDb } from './db.js'

describe('schema', () => {
  beforeEach(resetDb)

  it('rejects a second translation for the same page and locale', async () => {
    const page = await prisma.page.create({ data: { slug: 'a', legacyName: 'a' } })
    const data = { pageId: page.id, locale: 'el', title: 'A' }
    await prisma.pageTranslation.create({ data })
    await expect(prisma.pageTranslation.create({ data })).rejects.toThrow()
  })
})
