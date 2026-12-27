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
    // Some test versions of the app still send "Report a mistake" to the old address; the Privacy page names it there and nowhere else.
    expect.stringMatching(/^privacy\/index\.html:\d+: <p>“Report a mistake” opens an email to <a href="mailto:support@nobimichi\.com">support@nobimichi\.com<\/a> in your own mail app\. Some test versions of the app write to <a href="mailto:support@getkomichi\.com">support@getkomichi\.com<\/a> instead\./),
  ])
})

// The Privacy page's date is now the day the App Store changes go online (Copywriter, Dec 27): privacy.test.ts checks it.
