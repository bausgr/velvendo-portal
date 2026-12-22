const ALLOWED = new Set(['p', 'br', 'strong'])
const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, ref: string) => {
    if (ref[0] !== '#') return ENTITIES[ref.toLowerCase()] ?? whole
    const hex = ref[1] === 'x' || ref[1] === 'X'
    return String.fromCodePoint(Number.parseInt(ref.slice(hex ? 2 : 1), hex ? 16 : 10))
  })
}

const stripComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '')

/** Reduces the old markup to bare p, br and strong. Everything it returns is safe to put into a page unescaped. */
export function cleanBody(html: string): string {
  const out = stripComments(html)
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '')
    // Every "<" is either a whole tag (kept or dropped) or gets escaped
    .replace(/<[^<>]*>|</g, (token) => {
      const match = token.match(/^<(\/?)([a-z][a-z0-9]*)\b[^<>]*>$/i)
      if (!match) return /^<[!/a-z]/i.test(token) && token.endsWith('>') ? '' : '&lt;'
      const tag = match[2]!.toLowerCase()
      return ALLOWED.has(tag) ? `<${match[1]}${tag}>` : ''
    })
    .replace(/\s+/g, ' ')
    .trim()
  return out.replace(/<[^>]*>|&nbsp;|\s/g, '') === '' ? '' : out
}

const TEXT_BLOCK = /<div\b[^>]*\bclass="txt"[^>]*>([\s\S]*?)<\/div>/gi

export const hasTextBlock = (page: string) => stripComments(page).search(TEXT_BLOCK) >= 0

/**
 * The page's text. Some old pages have several blocks, one shown per photo: they are joined in
 * document order, without repeats or empty ones.
 */
export function extractBody(page: string): string {
  const blocks = new Map<string, string>()
  for (const match of stripComments(page).matchAll(TEXT_BLOCK)) {
    const text = cleanBody(match[1]!).replace(/<[^>]*>|\s/g, '')
    if (text && !blocks.has(text)) blocks.set(text, match[1]!)
  }
  const unique = [...blocks.values()]
  if (unique.length < 2) return unique[0] ?? ''
  return unique.map(b => (/<p\b/i.test(b) ? b : `<p>${b}</p>`)).join(' ')
}

const label = (raw: string) => decodeEntities(raw.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim()

/** Menu entries of one page: the left column, then the visible middle column (including the current page). */
export function extractMenu(page: string, selfName: string): { name: string; title: string }[] {
  const html = stripComments(page)
  const entries: { name: string; title: string }[] = []

  const left = html.match(/<div class="submenu">([\s\S]*?)<\/div>/i)?.[1] ?? ''
  // A label is whatever text precedes its arrow link, with or without a <span>
  let end = 0
  for (const m of left.matchAll(/<a\s+href="([^"#]+)\.html"[^>]*>[\s\S]*?<\/a>/gi)) {
    const title = label(left.slice(end, m.index).replace(/<br\s*\/?>/gi, ' '))
    end = m.index + m[0].length
    if (title) entries.push({ name: m[1]!, title })
  }

  for (const block of html.matchAll(/<div\b([^>]*class="subsubmenu"[^>]*)>([\s\S]*?)<\/div>/gi)) {
    if (/display\s*:\s*none/i.test(block[1]!)) continue
    const items = /<a\s+href="([^"#]+)\.html"[^>]*>([\s\S]*?)<\/a>|<span class="subsubmenu-selected"[^>]*>([\s\S]*?)<\/span>/gi
    for (const m of block[2]!.matchAll(items)) {
      entries.push(m[1] ? { name: m[1], title: label(m[2]!) } : { name: selfName, title: label(m[3]!) })
    }
  }
  return entries
}
