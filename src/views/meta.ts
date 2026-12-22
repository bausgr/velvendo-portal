const LIMIT = 160
const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' }

/** A page's text as one plain line for its meta description, or its title when it has none. */
export function describe(body: string, title: string): string {
  const text = body
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, e => ENTITIES[e]!)
    .replace(/\s+/g, ' ')
    .trim()
  if (!text) return title
  if (text.length <= LIMIT) return text
  const cut = text.slice(0, LIMIT)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s.,;:·]+$/, '')}…`
}
