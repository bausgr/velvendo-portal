import { describe, expect, it } from 'vitest'
import { html, raw } from '../../src/views/html.js'

describe('html', () => {
  it('escapes values', () => {
    expect(html`<a title="${'"><script>x</script>'}">${"a & 'b'"}</a>`.value)
      .toBe('<a title="&quot;&gt;&lt;script&gt;x&lt;/script&gt;">a &amp; &#39;b&#39;</a>')
  })
  it('passes nested templates, raw markup and lists through, and drops empty values', () => {
    expect(html`<ul>${[1, 2].map(n => html`<li>${n}</li>`)}</ul>${raw('<br>')}${false}${null}${undefined}`.value)
      .toBe('<ul><li>1</li><li>2</li></ul><br>')
  })
})
