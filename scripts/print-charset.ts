/**
 * Prints every character the Japanese font must contain: the content's
 * Japanese text, Japanese text in the app's own source, and the fixed extras
 * in scripts/font-extra-chars.txt. Used by scripts/build-fonts.py.
 */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { contentCharacters } from '../src/content/characters'
import { appSourceCharacters } from './source-characters'
import type { Example, Kanji, Word } from '../src/content/types'

const root = resolve(import.meta.dirname, '..')
const data = (name: string) => JSON.parse(readFileSync(join(root, 'src', 'content', 'data', name), 'utf8'))
const kanji = data('kanji.json') as Kanji[]
const words = data('words.json') as Word[]
const examples = data('examples.json') as Record<string, Example[]>
const extras = readFileSync(join(root, 'scripts', 'font-extra-chars.txt'), 'utf8').replace(/\n/g, '')

if (process.argv.includes('--parts')) {
  // Kanji parts such as 亻 and 氵 are drawn by whatever Japanese font the
  // device has when Zen Maru Gothic lacks them, so they are not required.
  const parts = new Set(kanji.flatMap((k) => k.parts.map((p) => p.char)))
  process.stdout.write([...parts].join(''))
  process.exit(0)
}

const all = new Set([...contentCharacters(kanji, words, examples), ...appSourceCharacters(join(root, 'src')), ...extras])
process.stdout.write([...all].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!).join(''))
