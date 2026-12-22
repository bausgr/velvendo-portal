// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { initViewer } from '../../src/client/photos.js'

const photos = [1, 2, 3].map(n => ({ url: `/photos/${n}.jpg`, width: 300, height: 400 }))

beforeEach(() => {
  document.body.innerHTML = `<figure data-viewer data-alt="Lake, {n}/{total}">
    <img src="/photos/1.jpg" alt="Lake, 1/3">
    <figcaption hidden><button data-step="-1"></button><span data-count>1/3</span><button data-step="1"></button></figcaption>
  </figure>`
  const figure = document.querySelector('figure')!
  figure.dataset.photos = JSON.stringify(photos)
  initViewer(figure)
})

const click = (step: number) => document.querySelector<HTMLButtonElement>(`[data-step="${step}"]`)!.click()
const state = () => [document.querySelector('img')!.getAttribute('src'), document.querySelector('img')!.alt, document.querySelector('[data-count]')!.textContent]

describe('photo viewer', () => {
  it('reveals the arrows', () => expect(document.querySelector('figcaption')!.hidden).toBe(false))
  it('steps forward and wraps to the first', () => {
    click(1)
    expect(state()).toEqual(['/photos/2.jpg', 'Lake, 2/3', '2/3'])
    click(1)
    click(1)
    expect(state()[0]).toBe('/photos/1.jpg')
  })
  it('steps back from the first to the last', () => {
    click(-1)
    expect(state()).toEqual(['/photos/3.jpg', 'Lake, 3/3', '3/3'])
  })
})
