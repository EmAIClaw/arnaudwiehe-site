import { test, expect } from '@playwright/test'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const luminance = rgb => rgb.map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => { const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y); return (high + 0.05) / (low + 0.05) }

for (const width of [320, 375, 1440]) {
  test(`home credentials and speaking headings are accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const badges = page.locator('.hero-certification')
    await expect(badges).toHaveCount(7)
    await expect(badges.locator('span')).toHaveText(['AIGP', 'CISSP', 'CCSP', 'CISM', 'CISA', 'CIPP/E', 'CFE'])
    for (const image of await badges.locator('img').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true)
    }
    const styles = await badges.first().evaluate(el => ({ color: getComputedStyle(el).color, opacity: getComputedStyle(el).opacity, gradient: getComputedStyle(el.closest('.hero-section')).backgroundImage }))
    expect(styles.color).toBe('rgb(212, 168, 67)')
    expect(styles.opacity).toBe('1')
    const stops = [...styles.gradient.matchAll(/rgb\((\d+), (\d+), (\d+)\)/g)].map(m => m.slice(1).map(Number))
    expect(stops.length).toBeGreaterThanOrEqual(2)
    for (const stop of stops) expect(contrast([212, 168, 67], stop)).toBeGreaterThanOrEqual(4.5)
    await expect(page.locator('h3.engagement-row-name')).toHaveCount(5)
    await expect(page.locator('h4.engagement-row-name')).toHaveCount(0)
    await expect(page.locator('h2.hero-credentials-heading')).toHaveText('Author of 3 books · International speaker')
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
    const audit = await page.evaluate(async () => axe.run(document, { runOnly: ['heading-order'] }))
    expect(audit.violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `/Users/ai/.hermes/profiles/ops/reports/credentials-headings-implementation/home-${width}.png`, fullPage: true })
  })
}

test('updated headings and certifications work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 375, height: 900 } })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('h3.engagement-row-name')).toHaveCount(5)
  await expect(page.locator('.hero-certification')).toHaveCount(7)
  expect(await page.locator('.hero-certification').first().evaluate(el => getComputedStyle(el).color)).toBe('rgb(212, 168, 67)')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await context.close()
})
