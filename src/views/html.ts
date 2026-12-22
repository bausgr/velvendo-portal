/** Markup that is already safe to send. */
export class Safe {
  constructor(readonly value: string) {}
}

/** Only for fixed markup and for text the importer has already reduced to p, br and strong. */
export const raw = (value: string) => new Safe(value)

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

function render(value: unknown): string {
  if (value instanceof Safe) return value.value
  if (Array.isArray(value)) return value.map(render).join('')
  if (value === false || value === null || value === undefined) return ''
  return String(value).replace(/[&<>"']/g, c => ESCAPES[c]!)
}

/** Template tag that escapes every value unless it is Safe. Always quote attributes. */
export function html(strings: TemplateStringsArray, ...values: unknown[]): Safe {
  return new Safe(strings.reduce((out, part, i) => out + render(values[i - 1]) + part))
}
