import { describe, expect, it } from 'vitest'
import { connectionString } from '../../src/db.js'
import { assertTestDatabase } from '../integration/db.js'

describe('test database guard', () => {
  it('checks the address the client really connects with', () => {
    expect(() => assertTestDatabase('postgres://u:p@localhost/velvendo')).toThrow('_test')
    expect(connectionString).toBe(process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL)
    expect(() => assertTestDatabase()).not.toThrow()
  })
})
