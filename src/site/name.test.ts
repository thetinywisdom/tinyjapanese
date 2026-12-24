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
  ])
})

it('has the Privacy page dated the day the Nobimichi site went live', () => {
  expect(readFileSync(new URL('privacy/index.html', here), 'utf8')).toContain('<p>Last updated: December 24, 2026</p>')
})
