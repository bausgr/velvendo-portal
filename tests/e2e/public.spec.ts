import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const item = '/el/politismos/grammata/test'

test('pick a language and reach an item page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'english' }).click()
  await page.getByRole('link', { name: 'Letters en' }).click()
  await page.getByRole('link', { name: 'Writer en' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Writer en')
})

test('the arrows step through the photos', async ({ page }) => {
  await page.goto(item)
  await page.getByRole('button', { name: 'Επόμενη φωτογραφία' }).click()
  await expect(page.locator('figure img')).toHaveAttribute('src', '/e2e/two.svg')
})

test('switching language keeps the page', async ({ page }) => {
  await page.goto(item)
  await page.getByRole('link', { name: 'Deutsch' }).click()
  await expect(page).toHaveURL(/\/de\/politismos\/grammata\/test$/)
})

test('a hidden page is 404', async ({ page }) => {
  const response = await page.goto('/el/politismos/grammata/hidden')
  expect(response?.status()).toBe(404)
})

test('keyboard focus is dark on the light columns', async ({ page }) => {
  await page.goto(item)
  await page.getByRole('button', { name: 'Επόμενη φωτογραφία' }).focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Επόμενη φωτογραφία' })).toHaveCSS('outline-color', 'rgb(59, 73, 89)')
})

test('a hovered link turns dark blue on a pale patch, without underline', async ({ page }) => {
  await page.goto(item)
  const link = page.getByRole('link', { name: 'Letters el' })
  await link.hover()
  await expect(link).toHaveCSS('color', 'rgb(10, 42, 102)')
  await expect(link).toHaveCSS('background-color', 'rgb(241, 238, 220)')
  await expect(link).toHaveCSS('text-decoration-line', 'none')
})

test('a hovered link in the middle column turns white, like the active one', async ({ page }) => {
  await page.goto('/el/politismos/grammata')
  const link = page.getByRole('link', { name: 'Writer el' })
  await link.hover()
  await expect(link).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(link).toHaveCSS('color', 'rgb(10, 42, 102)')
})

test('middle-column links span the whole column', async ({ page }) => {
  await page.goto('/el/politismos/grammata')
  const column = await page.locator('.item-menu').boundingBox()
  const link = await page.getByRole('link', { name: 'Writer el' }).boundingBox()
  expect([link?.x, link?.width]).toEqual([column?.x, column?.width])
})

for (const path of ['/', '/el/politismos', item]) {
  test(`${path} has no accessibility violations and no errors`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto(path, { waitUntil: 'networkidle' })
    expect(errors).toEqual([])
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' ')}`)).toEqual([])
  })

  test(`${path} does not scroll sideways at 375 px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(path)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  })
}
