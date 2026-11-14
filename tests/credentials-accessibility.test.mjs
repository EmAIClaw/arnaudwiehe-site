import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

test('hero certification list uses opaque existing gold rather than translucent text', () => {
  const css = fs.readFileSync('app/globals.css', 'utf8')
  const block = css.match(/\.hero-credentials-sub\s*\{([^}]+)\}/)[1]
  assert.match(block, /color:\s*var\(--gold-light\)\s*;/)
})

test('homepage speaking entry titles are level-three headings below Speaking', () => {
  const page = fs.readFileSync('app/page.tsx', 'utf8')
  assert.match(page, /<h3 className="engagement-row-name">\{event\.name\}<\/h3>/)
  assert.doesNotMatch(page, /<h4 className="engagement-row-name"/)
})
