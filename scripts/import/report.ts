import { LOCALES } from '../../src/shared/locales.js'
import type { LegacySite } from './parse.js'

const list = (items: string[]) => (items.length ? items.map(i => `- ${i}`).join('\n') : '- none')

export function buildReport(site: LegacySite, dryRun: boolean): string {
  const withText = LOCALES.map(l => `- ${l}: ${site.pages.filter(p => p.bodies[l]).length} pages with text`)
  return [
    `# Import report${dryRun ? ' (dry run, nothing written)' : ''}`,
    `Pages: ${site.pages.length}. Photos: ${new Set(site.pages.flatMap(p => p.images)).size}.`,
    withText.join('\n'),
    '## Hidden pages', list(site.pages.filter(p => !p.visible).map(p => p.name)),
    '## Missing image files', list(site.missingImages),
    '## Warnings', list(site.warnings),
  ].join('\n\n') + '\n'
}
