import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { imageSize } from '../../scripts/import/images.js'
import { parseSite, type LegacySite } from '../../scripts/import/parse.js'

/** Smallest buffers that carry a size: a JPEG start-of-frame and a GIF header. */
const jpeg = (w: number, h: number) => Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0])
const gif = (w: number, h: number) => Buffer.from([...Buffer.from('GIF89a'), w & 255, w >> 8, h & 255, h >> 8])

const menu = (self: string) => {
  const items = [['ktiria-b', 'Beta'], ['ktiria-a', 'Alpha'], ['ktiria-c', 'Gamma']]
  return `<div class="submenu">${items.map(([n, t]) => `<p><span>${t}</span><a href="${n}.html">x</a></p>`).join('')}</div><!-- ${self} -->`
}
const page = (self: string, extra = '') => `<html>${menu(self)}${extra}</html>`
const photo = (src: string, options: string[] = []) =>
  `<img src="../images/velvendo/${src}" alt="" name="show"/><select name="slide">${options.map(o => `<option value="../images/${o}">`).join('')}</select>`

let root: string
let site: LegacySite
const get = (name: string) => site.pages.find(p => p.name === name)!

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'legacy-'))
  mkdirSync(join(root, 'images/velvendo'), { recursive: true })
  for (const file of ['1 .JPG', '95.jpg']) writeFileSync(join(root, 'images/velvendo', file), jpeg(300, 400))
  writeFileSync(join(root, 'images/velvendo/ktiria-banner.gif'), gif(589, 666))
  for (const lang of ['gr', 'en', 'fr', 'de']) {
    mkdirSync(join(root, lang))
    writeFileSync(join(root, lang, 'ktiria.html'), page('ktiria', '<img src="../images/velvendo/ktiria-banner.gif">'))
    writeFileSync(join(root, lang, 'ktiria-a.html'), page('ktiria-a', photo('1 .JPG', ['velvendo/1 .JPG', 'velvendo/95.JPG', 'sample_image.gif', 'velvendo/gone.jpg'])))
    writeFileSync(join(root, lang, 'ktiria-b.html'), page('ktiria-b', lang === 'gr' ? '<div class="txt">κείμενο</div>' : ''))
    writeFileSync(join(root, lang, 'ktiria-c.html'), page('ktiria-c', photo('../sample_image.gif') + (lang === 'gr' ? '<div class="txt">&nbsp;</div>' : '')))
  }
  site = await parseSite(root)
})
afterAll(() => rmSync(root, { recursive: true, force: true }))

describe('parseSite', () => {
  it('orders siblings as in the Greek menu', () => {
    expect(['ktiria-a', 'ktiria-b', 'ktiria-c'].map(n => get(n).order)).toEqual([1, 0, 2])
  })
  it('takes titles from the menus', () => expect(get('ktiria-a').titles.en).toBe('Alpha'))
  it('skips sample placeholders', () => expect(get('ktiria-c').images).toEqual([]))
  it('matches 95.JPG to 95.jpg and keeps a name with a space', () => expect(get('ktiria-a').images).toEqual(['1 .JPG', '95.jpg']))
  it('gives a section its banner', () => expect(get('ktiria').images).toEqual(['ktiria-banner.gif']))
  it('hides an empty leaf but keeps its parent', () => {
    expect([get('ktiria-c').visible, get('ktiria').visible, get('ktiria-b').visible]).toEqual([false, true, true])
  })
  it('reports a missing image', () => expect(site.missingImages).toEqual(['gone.jpg']))
})

describe('imageSize', () => {
  it('reads JPEG and GIF sizes', () => {
    expect([imageSize(jpeg(300, 400)), imageSize(gif(589, 666))]).toEqual([{ width: 300, height: 400 }, { width: 589, height: 666 }])
  })
  it('warns about a page whose text block came out empty', () => {
    expect(site.warnings).toContain('el/ktiria-c: text block without text')
    expect(site.warnings).not.toContain('el/ktiria-b: text block without text')
  })
})
