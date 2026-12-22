import 'dotenv/config'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseSite } from './parse'
import { buildReport } from './report'

const args = process.argv.slice(2)
const dir = args.find(a => !a.startsWith('--'))
if (!dir) {
  console.error('Usage: npm run import -- <legacy folder> [--blob] [--dry-run]')
  process.exit(1)
}
const root = resolve(dir)
const dryRun = args.includes('--dry-run')

const site = await parseSite(root)
if (!dryRun) {
  // Loaded late so a dry run needs no database
  const { saveSite } = await import('./save')
  const { blobStore, localStore } = await import('./storage')
  const { prisma } = await import('../../server/utils/prisma')
  await saveSite(site, root, args.includes('--blob') ? blobStore : localStore())
  await prisma.$disconnect()
}
writeFileSync('import-report.md', buildReport(site, dryRun))
console.log(buildReport(site, dryRun))
