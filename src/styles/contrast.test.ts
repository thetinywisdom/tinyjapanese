import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { globSync } from 'node:fs'

const css = readFileSync(join(import.meta.dirname, '..', 'index.css'), 'utf8')

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`no ${selector} block`)
  const body = css.slice(start, css.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const PAIRS: [string, string][] = [
  ['foreground', 'background'],
  ['foreground', 'card'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'card'],
  ['primary-foreground', 'primary'],
  // A character on a Mastered (solid) tile, and the check on a right answer.
  ['on-mastered', 'mastered'],
  ['incorrect', 'background'],
  ['incorrect', 'card'],
]

// Focus rings and control borders are non-text: WCAG 1.4.11 asks for 3:1.
const NON_TEXT: [string, string][] = [
  ['ring', 'background'],
  ['ring', 'card'],
  ['muted-foreground', 'card'],
  // The edge of a Mastered tile (Kin's gold fill is light, so it carries a deeper edge).
  ['mastered-edge', 'background'],
  ['mastered-edge', 'card'],
  // The edge of a text field.
  ['input', 'card'],
  ['input', 'background'],
]

// The colour themes a learner can pick, each light and dark.
describe.each([
  ['Ai light', ':root'],
  ['Midori light', ":root[data-theme='midori']"],
  ['Kin light', ":root[data-theme='kin']"],
  ['Ai dark', ':root.dark'],
  ['Midori dark', ":root.dark[data-theme='midori']"],
  ['Kin dark', ":root.dark[data-theme='kin']"],
])('%s theme', (_name, selector) => {
  const vars = block(selector)
  test.each(PAIRS)('%s on %s reaches 4.5:1', (fg, bg) => {
    expect(vars[fg], `--${fg}`).toBeDefined()
    expect(vars[bg], `--${bg}`).toBeDefined()
    expect(ratio(vars[fg], vars[bg])).toBeGreaterThanOrEqual(4.5)
  })
  test.each(NON_TEXT)('%s on %s reaches 3:1', (fg, bg) => {
    expect(ratio(vars[fg], vars[bg])).toBeGreaterThanOrEqual(3)
  })
})

const src = join(import.meta.dirname, '..')
const sources = globSync('**/*.{tsx,css}', { cwd: src }).filter((f) => !f.endsWith('.test.tsx'))

test('focus rings are drawn at full strength, never faded', () => {
  const faded = sources.filter((f) => /(ring|outline)-ring\/\d+/.test(readFileSync(join(src, f), 'utf8')))
  expect(faded).toEqual([])
})

test('an unchecked radio button has a border strong enough to see', () => {
  const radio = readFileSync(join(src, 'components/ui/radio-group.tsx'), 'utf8')
  expect(radio).toMatch(/\bborder-muted-foreground\b/)
  expect(radio).not.toMatch(/(^|[\s"])border-input\b/)
})

test('colour blends mix in oklab: an oklch blend of near-greys loses its hue and shows pink', () => {
  const oklch = sources.filter((f) => /color-mix\(in[_ ]oklch/.test(readFileSync(join(src, f), 'utf8')))
  expect(oklch).toEqual([])
})

test('with reduced motion, the end-of-lesson bar shows its new value at once instead of waiting and jumping', () => {
  const reduce = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
  expect(reduce).toMatch(/\.animate-bar\s*\{\s*animation:\s*none\s*!important/)
})

test('with reduced motion, a mastered tile fades its text with its background, so light text never sits on a light tile', () => {
  const reduce = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
  expect(reduce).toMatch(/\.animate-master-ink\s*\{\s*animation-name:\s*tj-master-ink-fade\s*!important;\s*animation-duration:\s*200ms\s*!important/)
  expect(reduce).toMatch(/\.animate-master-cover\s*\{\s*animation-name:\s*tj-fade-out\s*!important;\s*animation-duration:\s*200ms\s*!important/)
})

test('an unlocking tile grows from 90%, not further: it is a big tile', () => {
  expect(css).toMatch(/@keyframes tj-unlock-bg\s*\{\s*from\s*\{\s*opacity:\s*0;\s*scale:\s*0\.9;/)
})
