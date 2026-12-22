import { describe, expect, it } from 'vitest'
import { parentOf, slugOf } from '../../scripts/import/tree.js'

const all = new Set(['politismos', 'politismos-grammata', 'pol-grammata-kleanthis', 'fisi', 'fisi-faraggi', 'fisi-faraggi-fyta_dentra', 'ktiria', 'ktiria-gymnasio'])

describe('parentOf', () => {
  it('has no parent for a section', () => expect(parentOf('politismos', all)).toBeNull())
  it('puts a pol- page under its politismos group', () => expect(parentOf('pol-grammata-kleanthis', all)).toBe('politismos-grammata'))
  it('puts an item under its group', () => expect(parentOf('fisi-faraggi-fyta_dentra', all)).toBe('fisi-faraggi'))
  it('puts a two-part name under the section', () => expect(parentOf('ktiria-gymnasio', all)).toBe('ktiria'))
})

describe('slugOf', () => {
  it('keeps only the part below the parent', () => expect(slugOf('pol-grammata-kleanthis', 'politismos-grammata')).toBe('kleanthis'))
  it('uses the whole name for a section', () => expect(slugOf('fisi', null)).toBe('fisi'))
})
