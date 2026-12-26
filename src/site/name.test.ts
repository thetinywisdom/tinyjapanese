// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// The site's own files: every word it shows, and every address it gives.
const here = new URL('.', import.meta.url)
const files = readdirSync(here, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(tsx?|html)$/.test(f) && !/\.test\./.test(f))
const lines = files.flatMap((f) => readFileSync(new URL(f, here), 'utf8').split('\n').map((line, n) => `${f}:${n + 1}: ${line.trim()}`))

it('says Nobimichi everywhere, the logo too, and Komichi only in the notice of the rename', () => {
  expect(lines.filter((l) => /komichi/i.test(l))).toEqual([
    expect.stringMatching(/^Home\.tsx:\d+: <p className="renamed"><b>Komichi is now Nobimichi\.<\/b>/),
    // Build 10 sends "Report a mistake" to this address; the Privacy page names it there and nowhere else.
    expect.stringMatching(/^privacy\/index\.html:\d+: <p>“Report a mistake” opens an email to <a href="mailto:support@getkomichi\.com">support@getkomichi\.com<\/a>/),
  ])
})

it('has the Privacy page dated the day the Nobimichi site went live', () => {
  expect(readFileSync(new URL('privacy/index.html', here), 'utf8')).toContain('<p>Last updated: December 26, 2026</p>')
})
