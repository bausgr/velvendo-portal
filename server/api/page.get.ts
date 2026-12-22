import type { Locale } from '../../shared/locales'
import { getPage } from '../services/content'
import { parsePageQuery } from '../validators/page-query'

// The data is cached, not the HTML, so each response gets its own CSP nonce
const cachedPage = defineCachedFunction((locale: Locale, slugs: string[]) => getPage(locale, slugs), {
  maxAge: 3600,
  name: 'page',
  getKey: (locale: Locale, slugs: string[]) => `${locale}/${slugs.join('/')}`,
})

export default defineEventHandler(async (event) => {
  const query = parsePageQuery(getQuery(event))
  const view = query && await cachedPage(query.locale, query.slugs)
  if (!view) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  return view
})
