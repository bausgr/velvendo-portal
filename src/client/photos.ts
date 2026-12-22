/** Turns the arrows under a photo on. Without this script the first photo simply stays. */
export function initViewer(figure: HTMLElement): void {
  const photos = JSON.parse(figure.dataset.photos ?? '[]') as { url: string; width: number; height: number }[]
  const img = figure.querySelector('img')
  const caption = figure.querySelector('figcaption')
  const count = figure.querySelector('[data-count]')
  if (!img || !caption || !count || photos.length < 2) return

  let index = 0
  for (const button of figure.querySelectorAll<HTMLButtonElement>('[data-step]')) {
    button.addEventListener('click', () => {
      index = (index + Number(button.dataset.step) + photos.length) % photos.length
      const photo = photos[index]!
      img.setAttribute('src', photo.url)
      img.width = photo.width
      img.height = photo.height
      img.alt = (figure.dataset.alt ?? '').replace('{n}', String(index + 1)).replace('{total}', String(photos.length))
      count.textContent = `${index + 1}/${photos.length}`
    })
  }
  caption.hidden = false
}

document.querySelectorAll<HTMLElement>('figure[data-viewer]').forEach(initViewer)
