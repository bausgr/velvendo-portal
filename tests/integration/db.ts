import { prisma } from '../../server/utils/prisma'

/** Integration tests wipe data, so they only run against a database whose name ends in `_test`. */
export function assertTestDatabase(): void {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set. Point .env.test at a disposable local database.')
  const dbName = new URL(url).pathname.slice(1)
  if (!dbName.endsWith('_test')) {
    throw new Error(`Refusing to run integration tests against "${dbName}": the name must end with _test.`)
  }
}

export async function resetDb(): Promise<void> {
  assertTestDatabase()
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "PageImage","Image","PageTranslation","Page" CASCADE')
}

export { prisma }
