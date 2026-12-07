/**
 * Copies stroke order from KanjiVG (https://kanjivg.tagaini.net, CC BY-SA 3.0) for the
 * kanji the courses teach and every kana into src/content/data/strokes/, in 32 small
 * shards so a session loads only the ones it shows.
 *
 *   npx tsx scripts/build-strokes.ts <path-to-kanjivg-checkout>
 *
 * A checkout: git clone --depth 1 https://github.com/KanjiVG/kanjivg
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Kanji } from '../src/content/types'

export const SHARDS = 32
const src = join(resolve(process.argv[2]), 'kanji')
const root = resolve(import.meta.dirname, '..')
const out = join(root, 'src', 'content', 'data', 'strokes')
const kanji = JSON.parse(readFileSync(join(root, 'src', 'content', 'data', 'kanji.json'), 'utf8')) as Kanji[]
const kana = (JSON.parse(readFileSync(join(root, 'src', 'content', 'data', 'kana.json'), 'utf8')) as { char: string }[]).flatMap((k) => [...k.char])
const wanted = new Set([...kanji.filter((k) => ['N5', 'N4', 'N3'].includes(k.level)).map((k) => k.char), ...kana])

/** A character's strokes in order: the d of each path in its KanjiVG file (the main one, not a variant). */
const all: Record<string, { strokes: string[] }> = {}
const files = new Set(readdirSync(src))
for (const c of wanted) {
  const file = `${c.codePointAt(0)!.toString(16).padStart(5, '0')}.svg`
  if (!files.has(file)) continue
  const svg = readFileSync(join(src, file), 'utf8')
  const strokes = [...svg.matchAll(/<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"/g)].sort((a, b) => Number(a[1]) - Number(b[1])).map((m) => m[2])
  if (strokes.length) all[c] = { strokes }
}

const shards: Record<string, string[]>[] = Array.from({ length: SHARDS }, () => ({}))
for (const c of [...wanted].sort()) if (all[c]) shards[c.codePointAt(0)! % SHARDS][c] = all[c].strokes
mkdirSync(out, { recursive: true })
shards.forEach((s, i) => writeFileSync(join(out, `${String(i).padStart(2, '0')}.json`), `${JSON.stringify(s)}\n`))
const missing = [...wanted].filter((c) => !all[c])
console.log(`strokes: ${wanted.size - missing.length} characters in ${SHARDS} shards${missing.length ? `, none for ${missing.join('')}` : ''}`)
