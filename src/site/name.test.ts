// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// The site's own files: every word it shows, and every address it gives.
const here = new URL('.', import.meta.url)
const files = readdirSync(here, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(tsx?|html)$/.test(f) && !/\.test\./.test(f))
const lines = files.flatMap((f) => readFileSync(new URL(f, here), 'utf8').split('\n').map((line, n) => `${f}:${n + 1}: ${line.trim()}`))

it('says Nobimichi everywhere, and Komichi only for the logo, until the new logo comes, and in the notice of the rename', () => {
  expect(lines.filter((l) => /komichi/i.test(l))).toEqual([
    expect.stringMatching(/^Home\.tsx:\d+: <p className="renamed"><b>Komichi is now Nobimichi\.<\/b>/),
    expect.stringMatching(/^logo-html\.ts:\d+: .*aria-label="Komichi"/),
  ])
})
