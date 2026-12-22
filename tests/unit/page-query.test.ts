import { describe, expect, it } from 'vitest'
import { parsePageQuery } from '../../server/validators/page-query'

describe('parsePageQuery', () => {
  it('splits a valid path, digits and underscores included', () => {
    expect(parsePageQuery({ locale: 'fr', path: 'ekklisies/metabyzantines/agiografies2' })).toEqual({ locale: 'fr', slugs: ['ekklisies', 'metabyzantines', 'agiografies2'] })
  })
  it.each([
    [{ locale: 'it', path: 'fisi' }],
    [{ locale: 'el', path: 'fisi/../x' }],
    [{ locale: 'el', path: 'a/b/c/d' }],
    [{ locale: 'el', path: '' }],
    [{ locale: 'el', path: ['fisi', 'ktiria'] }],
    [{}],
  ])('rejects %j', query => expect(parsePageQuery(query)).toBeNull())
})
