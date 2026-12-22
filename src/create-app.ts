import express, { type ErrorRequestHandler, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { STRINGS } from './i18n.js'
import { getLogoUrl, getPage, listPaths } from './services/content.js'
import { LOCALES, type Locale } from './shared/locales.js'
import { parsePageQuery } from './validators/page-query.js'
import { contentPage, languagePage, messagePage } from './views/pages.js'

// Vercel's CDN keeps pages for an hour, so new content appears without a redeploy
const CACHE = 'public, max-age=0, s-maxage=3600'

const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value)

export function createApp({ siteUrl = process.env.SITE_URL ?? '' } = {}) {
  const site = siteUrl.replace(/\/+$/, '')
  const app = express()
  // One proxy (Vercel) in front, so the rate limiter sees the visitor's address
  app.set('trust proxy', 1)

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        'script-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'https://*.public.blob.vercel-storage.com'],
        // Would break plain http on a developer's machine
        'upgrade-insecure-requests': process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
  }))
  // Before the limiter: a page's assets must not use up a visitor's allowance
  app.use(express.static('public'))
  // In memory by decision: every server instance counts on its own
  app.use(rateLimit({ windowMs: 5 * 60 * 1000, limit: 150, standardHeaders: 'draft-8', legacyHeaders: false }))

  const send = (res: Response, body: string) => res.set('Cache-Control', CACHE).type('html').send(body)
  const notFound = (res: Response, locale: Locale) => res.status(404).type('html').send(messagePage(locale, STRINGS[locale].notFound))

  app.get('/', async (_req, res) => send(res, languagePage(await getLogoUrl())))

  app.get('/robots.txt', (_req, res) => {
    res.type('text').send(`User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
  })

  app.get('/sitemap.xml', async (_req, res) => {
    // Addresses come from SITE_URL only, never from the request's Host header
    if (!site) return void res.sendStatus(404)
    const paths = await listPaths()
    const urls = LOCALES.flatMap(l => paths.map(p => `<url><loc>${site}/${l}/${p}</loc></url>`))
    res.set('Cache-Control', CACHE).type('xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
  })

  app.get('/:locale', (req, res) => (isLocale(req.params.locale) ? res.redirect(302, '/') : notFound(res, 'el')))

  app.get('/:locale/*slugs', async (req, res) => {
    const { locale, slugs } = req.params as unknown as { locale: string; slugs: string[] }
    const query = parsePageQuery({ locale, path: slugs.filter(Boolean).join('/') })
    const view = query && await getPage(query.locale, query.slugs)
    if (!query || !view) return void notFound(res, isLocale(locale) ? locale : 'el')
    send(res, contentPage(view, { locale: query.locale, path: query.slugs.join('/'), logo: await getLogoUrl(), siteUrl: site }))
  })

  app.use((_req, res) => void notFound(res, 'el'))

  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    const status = typeof error?.status === 'number' && error.status < 500 ? error.status : 500
    if (status === 500) console.error(error)
    res.status(status).type('text').send(status === 500 ? 'Server error' : 'Bad request')
  }
  app.use(onError)

  return app
}
