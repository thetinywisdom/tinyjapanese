/**
 * Builds src/content/data/*.json from the earlier site's data.
 *
 *   npx tsx scripts/build-content.ts <path-to-earlier-repo>
 *
 * The earlier repo is only read, never changed. Hand fixes go in
 * scripts/content-overrides.json ({ "<kanji>": Partial<Kanji> }) and are
 * applied last.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { kanjiIn, toHiragana } from '../src/content/kana'
import { STAND_INS } from '../src/content/stand-ins'
import { JLPT_LEVELS, type Example, type JlptLevel, type Kanji, type KanjiPart, type KanjiReading, type Word } from '../src/content/types'

interface StudyReading { type: 'on' | 'kun'; kana: string; anchor: string; anchorReading: string }
interface StudyEntry { meaning: string; primary: string; readings: StudyReading[] }
interface RadicalEntry { radicals?: string[]; on?: string[]; kun?: string[]; meaning: string; jlpt?: JlptLevel | null; grade?: number | null }
interface SourceWord { id: string; dictionary: string; reading: string; meaning: string; jlptLevel: JlptLevel }

const src = process.argv[2]
if (!src) {
  console.error('Usage: npx tsx scripts/build-content.ts <path-to-earlier-repo>')
  process.exit(1)
}
const dataDir = join(resolve(src), 'src', 'data')
const read = <T>(name: string): T => JSON.parse(readFileSync(join(dataDir, name), 'utf8')) as T
const root = resolve(import.meta.dirname, '..')
const outDir = join(root, 'src', 'content', 'data')

const study = read<{ kanji: Record<string, StudyEntry> }>('kanji-study.json').kanji
const radicals = read<{ kanji: Record<string, RadicalEntry>; radicalNames: Record<string, string> }>('kanji-radicals.json')
const sourceWords = read<{ entries: SourceWord[] }>('words.json').entries
const sourceExamples = read<{ byKanji: Record<string, Example[]> }>('examples.json').byKanji
const overrides = JSON.parse(readFileSync(join(root, 'scripts', 'content-overrides.json'), 'utf8')) as Record<string, Partial<Kanji>>

function partsOf(entry: RadicalEntry): KanjiPart[] {
  const out: KanjiPart[] = []
  for (const r of entry.radicals ?? []) {
    const part = r in STAND_INS ? STAND_INS[r] : { char: r, name: radicals.radicalNames[r] ?? null }
    if (part && !out.some((p) => p.char === part.char)) out.push(part)
  }
  return out
}

function dictionaryReadings(entry: RadicalEntry): KanjiReading[] {
  const out: KanjiReading[] = []
  const push = (kind: KanjiReading['kind'], kana: string) => {
    if (kana && !out.some((r) => r.kind === kind && r.kana === kana)) out.push({ kind, kana, example: null })
  }
  for (const on of entry.on ?? []) push('on', toHiragana(on).replace(/-/g, ''))
  for (const kun of entry.kun ?? []) push('kun', kun.replace(/[.-]/g, ''))
  return out
}

const kanji: Kanji[] = Object.entries(radicals.kanji).map(([char, entry]) => {
  const s = study[char]
  const readings: KanjiReading[] = s
    ? s.readings.map((r) => ({ kind: r.type, kana: toHiragana(r.kana), example: { word: r.anchor, reading: r.anchorReading } }))
    : dictionaryReadings(entry)
  const base: Kanji = {
    char,
    level: entry.jlpt ?? 'N1',
    meaning: s?.meaning ?? entry.meaning,
    readings,
    parts: partsOf(entry),
    grade: entry.grade ?? null,
    teachable: readings.length > 0 && readings.every((r) => r.example !== null),
  }
  const fixed = { ...base, ...overrides[char] }
  fixed.teachable = fixed.readings.length > 0 && fixed.readings.every((r) => r.example !== null)
  return fixed
})

const missingStudy = Object.keys(study).filter((c) => !(c in radicals.kanji))
if (missingStudy.length) console.warn(`Teaching material for kanji with no dictionary entry: ${missingStudy.join(' ')}`)

const levelIndex = (l: JlptLevel) => JLPT_LEVELS.indexOf(l)
kanji.sort(
  (a, b) =>
    levelIndex(a.level) - levelIndex(b.level) ||
    (a.grade ?? 99) - (b.grade ?? 99) ||
    a.char.codePointAt(0)! - b.char.codePointAt(0)!,
)

const words: Word[] = sourceWords.map((w) => ({
  id: w.id,
  word: w.dictionary,
  reading: w.reading,
  meaning: w.meaning,
  level: w.jlptLevel,
  kanji: kanjiIn(w.dictionary),
}))

const known = new Set(kanji.map((k) => k.char))
const examples: Record<string, Example[]> = {}
for (const [char, list] of Object.entries(sourceExamples)) if (known.has(char)) examples[char] = list

/** One record per line, so a diff shows exactly which entries changed. */
function writeLines(name: string, value: unknown[] | Record<string, unknown>) {
  const lines = Array.isArray(value)
    ? value.map((v) => JSON.stringify(v))
    : Object.entries(value).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`)
  const [open, close] = Array.isArray(value) ? ['[', ']'] : ['{', '}']
  writeFileSync(join(outDir, name), `${open}\n${lines.join(',\n')}\n${close}\n`)
}

writeLines('kanji.json', kanji)
writeLines('words.json', words)
writeLines('examples.json', examples)
console.log(`kanji ${kanji.length}, words ${words.length}, kanji with examples ${Object.keys(examples).length}`)
