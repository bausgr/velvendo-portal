import { describe, expect, it } from 'vitest'
import { describe as summary } from '../../src/views/meta.js'

describe('meta description', () => {
  it('is the page text without markup', () => {
    expect(summary('<p><strong>Old</strong> mill &amp; river.</p><p>By the<br>bridge</p>', 'Mill')).toBe('Old mill & river. By the bridge')
  })
  it('falls back to the title when there is no text', () => {
    expect(summary('<p> </p>', 'Mill')).toBe('Mill')
  })
  it('cuts long text at a word, within 160 characters', () => {
    const text = summary(`<p>${'water '.repeat(60)}</p>`, 'Mill')
    expect(text.length).toBeLessThanOrEqual(160)
    expect(text).toMatch(/^(water )+water…$/)
  })
})
