import { FLAGS } from '../assets/flags.js'
import { STRINGS } from '../i18n.js'
import { LOCALES, type Locale } from '../shared/locales.js'
import type { PageView } from '../shared/types.js'
import { html, raw } from './html.js'
import { layout } from './layout.js'
import { describe } from './meta.js'
import { groupMenu, itemMenu, languageSwitcher, photoViewer, sectionNav, wordmark } from './parts.js'

export function contentPage(view: PageView, ctx: { locale: Locale; path: string; logo: string | null; siteUrl: string }): string {
  const { locale, path, logo, siteUrl } = ctx
  const t = STRINGS[locale]
  const isSection = !path.includes('/')
  const banner = view.images[0]
  const sectionTitle = view.sections.find(s => s.current)?.title

  const head = siteUrl
    ? html`<link rel="canonical" href="${siteUrl}/${locale}/${path}">
${LOCALES.map(l => html`<link rel="alternate" hreflang="${l}" href="${siteUrl}/${l}/${path}">`)}`
    : undefined

  const body = html`<div class="mx-auto flex min-h-dvh max-w-[1000px] flex-col">
<a href="#content" class="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-3 on-light">${t.skip}</a>
<header class="flex flex-col lg:flex-row lg:items-start">
<a href="/" class="w-full max-w-[393px] shrink-0">${wordmark(logo)}<span class="sr-only">, ${t.home}</span></a>
<div class="min-w-0 flex-1 text-white">
${languageSwitcher(locale, path)}
${sectionNav(locale, view.sections)}
</div>
</header>
<div class="flex-1 md:grid md:grid-cols-[200px_150px_minmax(0,1fr)] lg:grid-cols-[254px_150px_minmax(0,1fr)]">
${groupMenu(locale, view.groups)}
${itemMenu(locale, view.items)}
<main id="content" class="on-light flex min-h-[666px] bg-cream">
<article class="min-w-0 flex-1 ${!isSection && 'px-4 py-6 lg:px-8 lg:pt-10'}">
<h1 class="${isSection ? 'sr-only' : 'mb-3 text-3xl font-medium text-title'}">${view.title}</h1>
${isSection
  ? banner && html`<img src="${banner.url}" width="${banner.width}" height="${banner.height}" alt="${view.title}" class="mx-auto h-auto w-full max-w-[589px]">`
  : photoViewer(locale, view.images, view.title)}
${view.body && html`<div class="page-body mx-auto mt-4 max-w-prose text-lg leading-7 ${isSection && 'px-4 pb-6'}">${raw(view.body)}</div>`}
</article>
${!isSection && html`<p aria-hidden="true" class="hidden w-16 shrink-0 pt-10 text-4xl font-medium tracking-widest text-title [writing-mode:vertical-rl] lg:block">${sectionTitle}</p>`}
</main>
</div>
</div>
<script type="module" src="/js/photos.js"></script>`

  const meta = { title: view.title, description: describe(view.body, view.title) }
  return layout({ locale, title: `${view.title} · Βελβεντό`, meta, head, body, footer: false })
}

export function languagePage(logo: string | null): string {
  const body = html`<main class="mx-auto w-full max-w-[943px] flex-1 pt-4 lg:pt-10">
<h1 class="sr-only">Δήμος Βελβεντού</h1>
<div aria-hidden="true">${wordmark(logo, true)}</div>
<ul class="flex justify-center gap-2 px-2 pt-6">
${FLAGS.map(([code, name, viewBox, art]) => html`<li><a href="/${code}/politismos" lang="${code}" title="${name}" aria-label="${name}" class="inline-flex h-12 w-16 items-center justify-center rounded hover:bg-slate-deep"><svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" class="h-8 w-12 rounded-[3px] outline-1 outline-white/60" aria-hidden="true">${raw(art)}</svg></a></li>`)}
</ul>
</main>`
  return layout({ locale: 'el', title: 'Βελβεντό', meta: { title: 'Βελβεντό', description: 'Βελβεντό' }, body, bodyClass: 'home-bg flex min-h-dvh flex-col' })
}

export function messagePage(locale: Locale, message: string): string {
  const body = html`<main class="mx-auto max-w-md px-4 py-16 text-center text-white">
<h1 class="text-3xl font-medium">${message}</h1>
<p class="mt-4"><a href="/" class="inline-flex min-h-11 items-center px-2">${STRINGS[locale].back}</a></p>
</main>`
  return layout({ locale, title: `${message} · Βελβεντό`, body })
}
