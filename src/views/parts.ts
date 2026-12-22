import { FLAGS } from '../assets/flags.js'
import { SECTION_ICONS } from '../assets/icons.js'
import { STRINGS } from '../i18n.js'
import type { Locale } from '../shared/locales.js'
import type { NavItem, PageImageView } from '../shared/types.js'
import { html, raw } from './html.js'
import { COPYRIGHT } from './layout.js'

export const arrow = raw('<span class="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/60" aria-hidden="true">▸</span>')

/** The logo lettering as text, beside the town photo. */
export function wordmark(photo: string | null, big = false) {
  return html`<span lang="el" class="flex w-full bg-mist ${big ? 'h-[120px] sm:h-[203px]' : 'h-[102px]'}">
  <span class="w-[9%] shrink-0 bg-slate-velv"></span>
  <span class="flex min-w-0 flex-1 items-end pb-3 text-slate-deep">
    <span class="-ml-[9%] mr-2 bg-cream py-0.5 pr-1 pl-[9%] font-medium tracking-[0.3em] ${big ? 'text-base sm:text-2xl' : 'text-sm'}">ΔΗΜΟΣ</span>
    <span class="font-medium leading-none ${big ? 'text-3xl sm:text-6xl' : 'text-3xl'}">Βελβεντού</span>
  </span>
  <span class="shrink-0 bg-cover bg-right ${big ? 'w-[24%]' : 'w-[120px]'}" ${photo ? html`style="background-image:url('${photo}')"` : ''}></span>
</span>`
}

export function languageSwitcher(locale: Locale, path: string) {
  return html`<ul class="flex justify-end gap-1 px-2 pt-1" aria-label="${STRINGS[locale].language}">
${FLAGS.map(([code, name, viewBox, art]) => html`<li><a href="/${code}/${path}" lang="${code}" title="${name}" aria-label="${name}" ${code === locale ? raw('aria-current="true"') : ''} class="inline-flex size-11 items-center justify-center rounded ${code === locale ? 'bg-slate-deep ring-2 ring-teal-velv ring-inset' : 'hover:bg-slate-deep'}"><svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" class="h-5 w-[30px] rounded-[2px] outline-1 outline-white/50" aria-hidden="true">${raw(art)}</svg></a></li>`)}
</ul>`
}

export function sectionNav(locale: Locale, sections: NavItem[]) {
  return html`<nav aria-label="${STRINGS[locale].sections}">
<ul class="grid grid-cols-4 gap-y-2 px-1 pb-2 md:grid-cols-8">
${sections.map(s => html`<li><a href="/${locale}/${s.path}" ${s.current ? raw('aria-current="page"') : ''} class="group flex flex-col items-center gap-1 rounded py-1 text-center text-sm leading-tight text-white">
<span class="flex size-11 items-center justify-center rounded-full ${s.current ? 'bg-teal-velv' : 'bg-[#a3abb5] group-hover:bg-mist'}"><svg viewBox="0 0 32 32" class="size-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${raw(SECTION_ICONS[s.path] ?? '')}</svg></span>
<span class="hyphens-auto break-words ${s.current && 'font-bold'}">${s.title}</span></a></li>`)}
</ul>
</nav>`
}

/** The dark left column. */
export function groupMenu(locale: Locale, groups: NavItem[]) {
  return html`<div class="flex flex-col bg-slate-velv px-3 pt-2 md:pt-6">
<nav aria-label="${STRINGS[locale].groups}">
<ul class="tracking-wide text-white">
${groups.map(g => html`<li><a href="/${locale}/${g.path}" ${g.current ? raw('aria-current="true"') : ''} class="flex min-h-11 items-center justify-end gap-3 py-1 text-right ${g.current && 'font-bold'}"><span>${g.title}</span>${arrow}</a></li>`)}
</ul>
</nav>
<footer class="mt-auto pt-6 text-right text-sm text-white">${COPYRIGHT}</footer>
</div>`
}

/** The light middle column; hidden on phones when it has nothing. */
export function itemMenu(locale: Locale, items: NavItem[]) {
  return html`<nav aria-label="${STRINGS[locale].items}" class="item-menu on-light bg-cream-light px-1 py-2 md:px-0 md:pt-8 ${!items.length && 'hidden md:block'}">
<ul class="flex flex-wrap gap-x-1 tracking-wide md:block">
${items.map(i => html`<li class="border-slate-deep/40 md:border-b"><a href="/${locale}/${i.path}" ${i.current ? raw('aria-current="page"') : ''} class="flex min-h-11 items-center rounded px-2 py-2 md:rounded-none md:px-3 ${i.current && 'bg-white font-bold'}">${i.title}</a></li>`)}
</ul>
</nav>`
}

export function photoViewer(locale: Locale, images: PageImageView[], title: string) {
  const first = images[0]
  if (!first) return ''
  const t = STRINGS[locale]
  const many = images.length > 1
  const altTemplate = t.photoAlt.replace('{title}', () => title)
  const alt = many ? altTemplate.replace('{n}', '1').replace('{total}', String(images.length)) : title
  // A fixed box keeps the arrows still while stepping through photos of different shapes
  const height = Math.max(...images.map(i => i.height))
  const button = 'flex size-11 cursor-pointer items-center justify-center rounded-full bg-slate-velv text-lg text-white'
  return html`<figure data-viewer class="flex flex-col items-center" data-alt="${altTemplate}" data-photos="${JSON.stringify(images)}">
<div class="flex w-full items-center justify-center" style="height:${height}px">
<img src="${first.url}" width="${first.width}" height="${first.height}" alt="${alt}" class="h-auto max-h-full w-auto max-w-full border border-ink">
</div>
${many && html`<figcaption hidden class="flex items-center justify-center gap-2 pt-2 text-center text-base font-bold">
<button type="button" data-step="-1" aria-label="${t.previous}" class="${button}">◂</button>
<span>${t.more} <span data-count aria-live="polite">1/${images.length}</span></span>
<button type="button" data-step="1" aria-label="${t.next}" class="${button}">▸</button>
</figcaption>`}
</figure>`
}
