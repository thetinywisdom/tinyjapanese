/**
 * Builds src/content/data/*.json from the earlier site's data.
 *
 *   npx tsx scripts/build-content.ts <path-to-earlier-repo> [path-to-JMdict_e.gz]
 *
 * JMdict (https://www.edrdg.org/pub/Nihongo/JMdict_e.gz, cached in fonts-src/)
 * supplies meanings for example words that words.json lacks. Without it those
 * meanings stay null and the content check fails for N5–N3.
 *
 * The earlier repo is only read, never changed. Hand fixes go in
 * scripts/content-overrides.json ({ "<kanji>": Partial<Kanji> }) and are
 * applied last.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import kuromoji from 'kuromoji'
import { alignReading, candidateReadings } from '../src/content/align'
import { applyFixes, missingFurigana, parseFurigana, sentenceFurigana, wordFurigana } from '../src/content/furigana'
import { soundVariants } from '../src/content/check'
import { kanjiIn, toHiragana } from '../src/content/kana'
import { STAND_INS } from '../src/content/stand-ins'
import { JLPT_LEVELS, type Example, type JlptLevel, type Kanji, type KanjiPart, type KanjiReading, type Word, type Course, type CourseKanji, type Highlight } from '../src/content/types'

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
const jmdictPath = process.argv[3]

/** keb|reb → up to three English glosses from the first sense. */
function readJmdict(path: string): Map<string, string> {
  const xml = gunzipSync(readFileSync(path)).toString('utf8')
  const out = new Map<string, string>()
  for (const [, body] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const sense = /<sense>([\s\S]*?)<\/sense>/.exec(body)?.[1]
    if (!sense) continue
    const glosses = [...sense.matchAll(/<gloss>([^<]*)<\/gloss>/g)].map((m) => m[1]).slice(0, 3)
    if (!glosses.length) continue
    const kebs = [...body.matchAll(/<keb>([^<]*)<\/keb>/g)].map((m) => m[1])
    const rebs = [...body.matchAll(/<reb>([^<]*)<\/reb>/g)].map((m) => m[1])
    for (const k of kebs) for (const r of rebs) if (!out.has(`${k}|${r}`)) out.set(`${k}|${r}`, glosses.join('; '))
  }
  return out
}
const jmdict = jmdictPath ? readJmdict(resolve(jmdictPath)) : new Map<string, string>()
const wordMeaning = new Map(sourceWords.map((w) => [`${w.dictionary}|${toHiragana(w.reading)}`, w.meaning]))
const exampleMeaning = (word: string, reading: string): string | null =>
  wordMeaning.get(`${word}|${toHiragana(reading)}`) ?? jmdict.get(`${word}|${toHiragana(reading)}`) ?? null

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
    ? s.readings.map((r) => ({
        kind: r.type,
        kana: toHiragana(r.kana),
        example: { word: r.anchor, reading: r.anchorReading, meaning: exampleMeaning(r.anchor, r.anchorReading) },
      }))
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
  // Overridden examples get their meanings the same way.
  fixed.readings = fixed.readings.map((r) =>
    r.example && !r.example.meaning ? { ...r, example: { ...r.example, meaning: exampleMeaning(r.example.word, r.example.reading) } } : r,
  )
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

// ── The N5 course ─────────────────────────────────────────────────────────
const byChar = new Map(kanji.map((k) => [k.char, k]))
const readingsOf = (c: string) => {
  const k = byChar.get(c)
  return k ? candidateReadings(k) : []
}

function highlightFor(k: Kanji, r: KanjiReading): Highlight | null {
  if (!r.example) return null
  const word = [...r.example.word]
  // Only the kanji being taught must match its own readings; the others may take any sound (日本人: 日 is said に).
  const segs = alignReading(r.example.word, r.example.reading, readingsOf, (c) => c !== k.char)
  if (!segs) return null
  const kana = toHiragana(r.kana)
  for (let i = 0; i < word.length; i++) {
    if (word[i] !== k.char) continue
    const seg = segs[i]
    if (soundVariants(kana).includes(seg)) return { start: i, end: i + 1, sound: seg }
    // A kun reading with okurigana covers the kana that follow the kanji.
    if (r.kind === 'kun' && kana.startsWith(seg)) {
      let end = i + 1
      let said = seg
      while (end < word.length && said.length < kana.length && segs[end] === kana[said.length]) said += segs[end++]
      if (said === kana) return { start: i, end, sound: said }
    }
  }
  return null
}

const NUMBERS = [...'一二三四五六七八九十百千万']
/** The levels that have teaching material, each its own course. */
const COURSE_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3']
const allKanji = new Set(kanji.map((k) => k.char))

/** A level's kanji in teaching order: simpler (lower grade) first, then those built from fewer other kanji. */
function levelKanji(level: JlptLevel): Kanji[] {
  const kanjiParts = (k: Kanji) => k.parts.filter((p) => p.char !== k.char && allKanji.has(p.char)).length
  return kanji
    .filter((k) => k.level === level)
    .sort((a, b) => {
      if (level === 'N5') {
        const na = NUMBERS.indexOf(a.char)
        const nb = NUMBERS.indexOf(b.char)
        if (na >= 0 || nb >= 0) return (na < 0 ? 99 : na) - (nb < 0 ? 99 : nb)
      }
      return (a.grade ?? 99) - (b.grade ?? 99) || kanjiParts(a) - kanjiParts(b) || a.char.codePointAt(0)! - b.char.codePointAt(0)!
    })
}

/** The words of a meaning as a learner reads them: "to leave" and "leave (a place)" are both "leave". */
const meaningWords = (m: string) =>
  new Set(
    m
      .toLowerCase()
      .replace(/\([^)]*\)/g, '')
      .split(/[;,]/)
      .map((x) => x.trim().replace(/^to /, ''))
      .filter(Boolean),
  )
const shareWord = (a: string, b: string) => {
  const wa = meaningWords(a)
  return [...meaningWords(b)].some((x) => wa.has(x))
}
/** The course a word belongs to: the later of its own level and its hardest kanji's. Null past N3 or with a kanji no course teaches. */
function wordCourse(w: Word): JlptLevel | null {
  if (w.kanji.length === 0) return null
  const levels = w.kanji.map((c) => byChar.get(c)?.level)
  if (levels.some((l) => !l || !COURSE_LEVELS.includes(l))) return null
  const idx = Math.max(levelIndex(w.level), ...levels.map((l) => levelIndex(l!)))
  return idx <= levelIndex('N3') ? JLPT_LEVELS[idx] : null
}

/** A level's words: covered by the kanji card that teaches them, or taught as their own items. */
function levelWords(level: JlptLevel, levelK: Kanji[]) {
  const covered: Record<string, string> = {}
  const taught: Word[] = []
  for (const w of words) {
    if (wordCourse(w) !== level) continue
    // A lone kanji word is learned with its kanji only when the card teaches its reading (話 はなし is not).
    const alone = levelK.find(
      (k) => k.char === w.word && shareWord(k.meaning, w.meaning) && k.readings.some((r) => toHiragana(r.kana) === toHiragana(w.reading)),
    )
    const onCard = levelK.find((k) => k.readings.some((r) => r.example?.word === w.word))
    const by = alone ?? onCard
    if (by) covered[w.id] = by.char
    else taught.push(w)
  }
  return { covered, taught }
}

// ── Furigana ──────────────────────────────────────────────────────────────
// Sentences are split into words by kuromoji (IPAdic), here at build time only.
// N5 words and the course's example words override how it splits or reads them
// (一人 ひとり, not いちにん). Only these: rare dictionary words would win where a
// learner reads the parts (木の下 is き・の・した, not このした).
const tokenizer = await new Promise<kuromoji.Tokenizer<kuromoji.IpadicFeatures>>((done, fail) =>
  kuromoji.builder({ dicPath: join(root, 'node_modules', 'kuromoji', 'dict') }).build((err, t) => (err ? fail(err) : done(t))),
)
// Hand fixes (scripts/furigana-fixes.json) for words the analyser reads as one where a learner reads the parts.
const fixes = new Map(
  Object.entries(JSON.parse(readFileSync(join(root, 'scripts', 'furigana-fixes.json'), 'utf8')) as Record<string, string>).map(([k, v]) => [k, parseFurigana(v)]),
)

function buildCourse(level: JlptLevel): Course {
  const levelK = levelKanji(level)
  const { covered, taught } = levelWords(level, levelK)
  const courseKanji: CourseKanji[] = levelK.map((k) => ({ ...k, highlights: k.readings.map((r) => highlightFor(k, r)) }))
  // The words a learner at this level knows override how the analyser splits or reads them.
  const lexicon = new Map<string, string>()
  for (const k of kanji.filter((x) => levelIndex(x.level) <= levelIndex(level)))
    for (const r of k.readings) if (r.example && !lexicon.has(r.example.word)) lexicon.set(r.example.word, toHiragana(r.example.reading))
  for (const w of words) if (levelIndex(w.level) <= levelIndex(level) && !lexicon.has(w.word)) lexicon.set(w.word, toHiragana(w.reading))
  const furiganaOf = (ja: string) =>
    applyFixes(
      sentenceFurigana(
        tokenizer.tokenize(ja).map((t) => ({ surface: t.surface_form, reading: t.reading && t.reading !== '*' ? t.reading : '' })),
        lexicon,
        readingsOf,
      ),
      fixes,
    )

  for (const k of courseKanji)
    k.readings = k.readings.map((r) => (r.example ? { ...r, example: { ...r.example, furigana: wordFurigana(r.example.word, r.example.reading, readingsOf) } } : r))
  const taughtWithFurigana = taught.map((w) => ({ ...w, furigana: wordFurigana(w.word, w.reading, readingsOf) }))
  const courseExamples = Object.fromEntries(
    levelK
      .filter((k) => examples[k.char])
      // Some source sentences spell a reading out in brackets, 年（とし）; furigana does that job now.
      .map((k) => [k.char, examples[k.char].map((e) => ({ ...e, ja: e.ja.replace(/（[ぁ-ゖ]+）/g, '') })).map((e) => ({ ...e, furigana: furiganaOf(e.ja) }))]),
  )
  const unread = [
    ...courseKanji.flatMap((k) => k.readings.flatMap((r) => (r.example?.furigana ? missingFurigana(r.example.furigana) : []))),
    ...taughtWithFurigana.flatMap((w) => missingFurigana(w.furigana)),
    ...Object.values(courseExamples).flatMap((list) => list.flatMap((e) => missingFurigana(e.furigana))),
  ]
  console.log(`${level} furigana: ${unread.length} kanji runs without a reading${unread.length ? `: ${unread.slice(0, 40).join(' ')}` : ''}`)
  if (level === 'N5') {
    // One reading over kanji with kana between them (木の下) is worth a look: add a fix if a learner would read the parts.
    const spanning = new Set(Object.values(courseExamples).flatMap((list) => list.flatMap((e) => e.furigana.filter(([t, r]) => r && /[^\u3400-\u9fff々][\u3400-\u9fff々]/u.test(t.slice(1))).map(([t, r]) => `${t}[${r}]`))))
    if (spanning.size) console.log(`furigana: check these: ${[...spanning].join(' ')}`)
  }
  console.log(`${level} course: ${courseKanji.length} kanji, ${taught.length} words taught, ${Object.keys(covered).length} covered, missing highlights ${courseKanji.flatMap((k) => k.highlights.filter((h) => !h)).length}`)
  // The covered words themselves, so Progress can show them; they are learned with their kanji.
  const coveredWords = Object.fromEntries(
    Object.keys(covered).map((id) => {
      const w = words.find((x) => x.id === id)!
      return [id, { word: w.word, reading: w.reading, meaning: w.meaning }]
    }),
  )
  return { level, kanji: courseKanji, words: taughtWithFurigana, covered, coveredWords, examples: courseExamples }
}

writeLines('kanji.json', kanji)
writeLines('words.json', words)
writeLines('examples.json', examples)
for (const level of COURSE_LEVELS) writeFileSync(join(outDir, `course-${level.toLowerCase()}.json`), `${JSON.stringify(buildCourse(level), null, 1)}\n`)
console.log(`kanji ${kanji.length}, words ${words.length}, kanji with examples ${Object.keys(examples).length}`)
