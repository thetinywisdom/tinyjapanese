import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { appSourceCharacters } from '../../scripts/source-characters'
import { contentCharacters } from '../content/characters'
import type { Example, Kanji, Word } from '../content/types'
import kanji from '../content/data/kanji.json'
import words from '../content/data/words.json'
import examples from '../content/data/examples.json'

const root = join(import.meta.dirname, '..', '..')
const charset = new Set(readFileSync(join(root, 'src/content/data/charset.txt'), 'utf8'))

test('the trimmed Japanese font covers every character the app uses', () => {
  const used = contentCharacters(kanji as Kanji[], words as Word[], examples as Record<string, Example[]>) + appSourceCharacters(join(root, 'src'))
  const missing = [...new Set(used)].filter((ch) => !charset.has(ch))
  expect(missing, 'Content changed: run python3 scripts/build-fonts.py').toEqual([])
})

test('Zen Maru Gothic loads as one file per weight, never in slices', () => {
  const css = readFileSync(join(root, 'src/styles/fonts.css'), 'utf8')
  const zen = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map((m) => m[0]).filter((b) => b.includes('Zen Maru Gothic'))
  expect(zen).toHaveLength(2)
  for (const block of zen) expect(block).not.toMatch(/unicode-range\s*:/)
  expect(css).toContain('zen-maru-gothic-500.woff2')
  expect(css).toContain('zen-maru-gothic-700.woff2')
})
