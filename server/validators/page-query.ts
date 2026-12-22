import { z } from 'zod'
import { LOCALES, type Locale } from '../../shared/locales'

const schema = z.object({
  locale: z.enum(LOCALES),
  path: z.string().regex(/^[a-z0-9_]+(\/[a-z0-9_]+){0,2}$/),
})

export function parsePageQuery(query: unknown): { locale: Locale; slugs: string[] } | null {
  const result = schema.safeParse(query)
  return result.success ? { locale: result.data.locale, slugs: result.data.path.split('/') } : null
}
