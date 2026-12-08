/**
 * Builds the N2 and N1 courses.
 *
 *   npx tsx scripts/build-upper.ts
 *
 * The teaching material for every N2 and N1 kanji (meaning, the readings it
 * teaches, one common example word per reading, example sentences) is in
 * scripts/kanji/upper.json. It was drafted from KANJIDIC2, JMdict,
 * JmdictFurigana and the JLPT word lists, then reviewed by hand. This script
 * writes it into kanji.json and examples.json and builds course-n2.json and
 * course-n1.json. N5–N3 are left as they are.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { courseBuilder } from './course-lib'
import type { Example, Kanji, KanjiReading, Word } from '../src/content/types'

interface UpperReading { kind: KanjiReading['kind']; kana: string; word: string; reading: string; meaning: string }
interface UpperKanji { meaning: string; readings: UpperReading[]; sentences: Example[] }

const root = resolve(import.meta.dirname, '..')
const dataDir = join(root, 'src', 'content', 'data')
const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T

const kanji = read<Kanji[]>(join(dataDir, 'kanji.json'))
// Words a review found unfit to teach (a rare or dubious entry on the JLPT lists), by JMdict id.
const drops = new Set(read<string[]>(join(root, 'scripts', 'kanji', 'word-drops.json')))
const words = read<Word[]>(join(dataDir, 'words.json')).filter((w) => !drops.has(w.id))
const examples = read<Record<string, Example[]>>(join(dataDir, 'examples.json'))
const upper = read<Record<string, UpperKanji>>(join(root, 'scripts', 'kanji', 'upper.json'))

const problems: string[] = []
for (const k of kanji) {
  if (k.level !== 'N2' && k.level !== 'N1') continue
  const u = upper[k.char]
  if (!u) {
    problems.push(`${k.char} (${k.level}) has no teaching material`)
    continue
  }
  k.meaning = u.meaning
  k.readings = u.readings.map((r) => ({ kind: r.kind, kana: r.kana, example: { word: r.word, reading: r.reading, meaning: r.meaning } }))
  k.teachable = k.readings.length > 0
  if (!k.teachable) problems.push(`${k.char} teaches no reading`)
  if (u.sentences.length) examples[k.char] = u.sentences
  else delete examples[k.char]
}
for (const c of Object.keys(upper)) if (!kanji.some((k) => k.char === c && (k.level === 'N2' || k.level === 'N1'))) problems.push(`${c} is not an N2 or N1 kanji`)
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}

/** One record per line, so a diff shows exactly which entries changed. */
function writeLines(name: string, value: unknown[] | Record<string, unknown>) {
  const lines = Array.isArray(value)
    ? value.map((v) => JSON.stringify(v))
    : Object.entries(value).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`)
  const [open, close] = Array.isArray(value) ? ['[', ']'] : ['{', '}']
  writeFileSync(join(dataDir, name), `${open}\n${lines.join(',\n')}\n${close}\n`)
}
writeLines('kanji.json', kanji)
writeLines('examples.json', examples)

const buildCourse = await courseBuilder({ root, kanji, words, examples, courseLevels: ['N5', 'N4', 'N3', 'N2', 'N1'] })
for (const level of ['N2', 'N1'] as const) writeFileSync(join(dataDir, `course-${level.toLowerCase()}.json`), `${JSON.stringify(buildCourse(level), null, 1)}\n`)
