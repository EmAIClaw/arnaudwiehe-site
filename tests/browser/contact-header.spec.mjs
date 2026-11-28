import { test, expect } from '@playwright/test'

for (const javaScriptEnabled of [true, false]) {
  test.describe(`Contact layout with JavaScript ${javaScriptEnabled ? 'on' : 'off'}`, () => {
    test.use({ javaScriptEnabled })
    for (const width of [390, 1280]) {
      test(`heading clears the fixed navigation at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 })
        const response = await page.goto('/contact/')
        expect(response.status()).toBe(200)
        const heading = page.getByRole('heading', { level: 1, name: 'Get in Touch' })
        await expect(heading).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        const gap = await heading.evaluate(el => el.getBoundingClientRect().top - document.querySelector('.nav-wrapper').getBoundingClientRect().bottom)
        console.log(`Contact gap: ${width}px, JS ${javaScriptEnabled}: ${gap}px`)
        expect(gap).toBeGreaterThan(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      })
    }
  })
}
