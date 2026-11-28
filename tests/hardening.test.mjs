import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('security.txt is unexpired and expires within one year', async () => {
  const text = await readFile('public/.well-known/security.txt', 'utf8')
  const expires = text.match(/^Expires:\s*(.+)$/m)?.[1]
  assert.ok(expires, 'Expires field not found')
  const expiry = new Date(expires)
  const now = Date.now()
  assert.ok(expiry.getTime() > now, `Invalid or expired Expires: ${expires}`)
  assert.ok(expiry.getTime() < now + 365 * 86400000, `Expires ${expires} is too far ahead`)
})

test('enforced CSP does not allow Google Fonts origins', async () => {
  const headers = await readFile('public/_headers', 'utf8')
  const csp = headers.match(/Content-Security-Policy: (.+)/)?.[1]
  assert.ok(csp, 'enforced CSP not found')
  assert.ok(!csp.includes('fonts.googleapis.com'), 'style-src still allows fonts.googleapis.com')
  assert.ok(!csp.includes('fonts.gstatic.com'), 'font-src still allows fonts.gstatic.com')
})

test('layout does not preconnect to Google Fonts', async () => {
  const layout = await readFile('app/layout.tsx', 'utf8')
  assert.ok(!layout.includes('fonts.googleapis.com'), 'preconnect to fonts.googleapis.com still present')
  assert.ok(!layout.includes('fonts.gstatic.com'), 'preconnect to fonts.gstatic.com still present')
})
