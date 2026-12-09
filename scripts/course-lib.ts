/**
 * Builds one level's course (teaching order, highlights, words, furigana) from
 * kanji, words and example sentences, for build-upper.ts (N2–N1). It follows
 * build-content.ts, which built N5–N3 from the earlier site and can't run
 * without it; N5–N3 have been hand-reviewed since, so only N2–N1 are rebuilt.
 */
import { join } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import kuromoji from 'kuromoji'
import { alignReading, candidateReadings } from '../src/content/align'
import { missingFurigana, parseFurigana, sentenceFurigana, wordFurigana } from '../src/content/furigana'
import { soundVariants } from '../src/content/check'
import { toHiragana } from '../src/content/kana'
import { JLPT_LEVELS, type Furigana, type Example, type JlptLevel, type Kanji, type KanjiReading, type Word, type Course, type CourseKanji, type Highlight } from '../src/content/types'

const levelIndex = (l: JlptLevel) => JLPT_LEVELS.indexOf(l)
const RENYOU: Record<string, string> = Object.fromEntries([...'うくぐすつぬぶむる'].map((c, i) => [c, 'いきぎしちにびみり'[i]]))
/** How a kun reading can appear in a word: as written, or as its verb's stem form (繰る → 繰り返す くり, 遣う → 小遣い づかい, 宛てる → 宛先 あて). */
function kunForms(kana: string): string[] {
  const out = new Set(soundVariants(kana))
  const last = kana[kana.length - 1]
  if (kana.length > 1 && RENYOU[last]) for (const v of soundVariants(kana.slice(0, -1) + RENYOU[last])) out.add(v)
  if (kana.length > 2 && last === 'る') for (const v of soundVariants(kana.slice(0, -1))) out.add(v)
  return [...out]
}
/**
 * Replaces runs of pieces by hand fixes. With `inside`, a fix may also start or end inside a piece that has no
 * reading (one sentence's own fixes: ヶ月 in "二ヶ月先"); otherwise it must cover whole pieces (生臭 = 生 + 臭).
 */
export function applyRunFixes(f: Furigana, fixes: Map<string, Furigana>, inside = false): Furigana {
  let out = f
  for (const [key, fix] of [...fixes].sort((a, b) => b[0].length - a[0].length)) {
    for (let guard = 0; guard < 20; guard++) {
      const starts: number[] = []
      let at = 0
      for (const p of out) {
        starts.push(at)
        at += p[0].length
      }
      const text = out.map((p) => p[0]).join('')
      let from = text.indexOf(key)
      let done = false
      while (from >= 0 && !done) {
        const to = from + key.length
        const i = starts.findLastIndex((st) => st <= from)
        const j = starts.findLastIndex((st) => st < to)
        const cutStart = from - starts[i]
        const cutEnd = starts[j] + out[j][0].length - to
        const plainEdges = (cutStart === 0 || !out[i][1]) && (cutEnd === 0 || !out[j][1])
        const alreadyFixed = out.slice(i, j + 1).map((p) => (p[1] ? `${p[0]}[${p[1]}]` : p[0])).join('') === fix.map((p) => (p[1] ? `${p[0]}[${p[1]}]` : p[0])).join('')
        if (!alreadyFixed && plainEdges && (inside || (cutStart === 0 && cutEnd === 0))) {
          const before: Furigana = cutStart ? [[out[i][0].slice(0, cutStart)]] : []
          const after: Furigana = cutEnd ? [[out[j][0].slice(out[j][0].length - cutEnd)]] : []
          out = tidy([...out.slice(0, i), ...before, ...fix, ...after, ...out.slice(j + 1)])
          done = true
        } else from = text.indexOf(key, from + 1)
      }
      if (!done) break
    }
  }
  return out
}
/** Joins neighbouring plain pieces. */
function tidy(f: Furigana): Furigana {
  const out: Furigana = []
  for (const p of f) {
    if (!p[0]) continue
    const last = out[out.length - 1]
    if (last && !last[1] && !p[1]) out[out.length - 1] = [last[0] + p[0]]
    else out.push(p)
  }
  return out
}

const NUMBERS = [...'一二三四五六七八九十百千万']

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

export interface CourseSources {
  root: string
  kanji: Kanji[]
  words: Word[]
  examples: Record<string, Example[]>
  /** The levels that have teaching material, each its own course. */
  courseLevels: JlptLevel[]
}

export async function courseBuilder({ root, kanji, words, examples, courseLevels }: CourseSources) {
  const byChar = new Map(kanji.map((k) => [k.char, k]))
  const readingsOf = (c: string) => {
    const k = byChar.get(c)
    return k ? candidateReadings(k) : []
  }
  const allKanji = new Set(kanji.map((k) => k.char))
  const last = courseLevels[courseLevels.length - 1]

  function highlightFor(k: Kanji, r: KanjiReading): Highlight | null {
    if (!r.example) return null
    const word = [...r.example.word]
    // Only the kanji being taught must match its own readings; the others may take any sound (日本人: 日 is said に).
    const kana = toHiragana(r.kana)
    // A word read as a whole, its reading listed for this kanji: 蕎麦 そば, 饂飩 うどん.
    if (r.kind === 'kun' && toHiragana(r.example.reading) === kana && !/[ぁ-ゖァ-ヺ]/u.test(r.example.word) && word.length > 1)
      return { start: 0, end: word.length, sound: kana }
    const segs = alignReading(r.example.word, r.example.reading, readingsOf, (c) => c !== k.char)
    if (!segs) return null
    for (let i = 0; i < word.length; i++) {
      if (word[i] !== k.char) continue
      const seg = segs[i]
      if (soundVariants(kana).includes(seg)) return { start: i, end: i + 1, sound: seg }
      // A kun reading with okurigana covers the kana that follow the kanji (見栄え: ば + え is はえ voiced).
      if (r.kind === 'kun')
        for (const v of kunForms(kana)) {
          if (!v.startsWith(seg)) continue
          let end = i + 1
          let said = seg
          while (end < word.length && said.length < v.length && segs[end] === v[said.length]) said += segs[end++]
          if (said === v) return { start: i, end, sound: said }
        }
    }
    return null
  }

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

  /** The course a word belongs to: the later of its own level and its hardest kanji's. Null past the last course or with a kanji no course teaches. */
  function wordCourse(w: Word): JlptLevel | null {
    if (w.kanji.length === 0) return null
    const levels = w.kanji.map((c) => byChar.get(c)?.level)
    if (levels.some((l) => !l || !courseLevels.includes(l))) return null
    const idx = Math.max(levelIndex(w.level), ...levels.map((l) => levelIndex(l!)))
    return idx <= levelIndex(last) ? JLPT_LEVELS[idx] : null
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
      // A card covers a word only in the reading it teaches (玩具 がんぐ is on 玩's card; 玩具 おもちゃ is not).
      const onCard = levelK.find((k) => k.readings.some((r) => r.example?.word === w.word && toHiragana(r.example.reading) === toHiragana(w.reading)))
      const by = alone ?? onCard
      if (by) covered[w.id] = by.char
      else taught.push(w)
    }
    return { covered, taught }
  }

  // Sentences are split into words by kuromoji (IPAdic), here at build time only.
  // The level's words and example words override how it splits or reads them
  // (一人 ひとり, not いちにん). Only these: rare dictionary words would win where a
  // learner reads the parts (木の下 is き・の・した, not このした).
  const tokenizer = await new Promise<kuromoji.Tokenizer<kuromoji.IpadicFeatures>>((done, fail) =>
    kuromoji.builder({ dicPath: join(root, 'node_modules', 'kuromoji', 'dict') }).build((err, t) => (err ? fail(err) : done(t))),
  )
  // Hand fixes (scripts/furigana-fixes.json) for words the analyser reads as one where a learner reads the parts.
  const fixes = new Map(
    Object.entries(JSON.parse(readFileSync(join(root, 'scripts', 'furigana-fixes.json'), 'utf8')) as Record<string, string>).map(([k, v]) => [k, parseFurigana(v)]),
  )

  // Word readings from JmdictFurigana where the aligner splits a word another way (scripts/kanji/word-furigana.json: "word|reading" → written).
  const wordFixPath = join(root, 'scripts', 'kanji', 'word-furigana.json')
  const wordFixes = new Map(
    Object.entries(existsSync(wordFixPath) ? (JSON.parse(readFileSync(wordFixPath, 'utf8')) as Record<string, string>) : {}).map(([k, v]) => [k, parseFurigana(v)]),
  )
  const furiganaOfWord = (word: string, reading: string) =>
    wordFixes.get(`${word}|${toHiragana(reading)}`) ?? applyRunFixes(wordFurigana(word, reading, readingsOf), fixes)

  // Per-sentence fixes (scripts/kanji/sentence-furigana.json: sentence → { word: written }) where one sentence needs another reading.
  const sentenceFixPath = join(root, 'scripts', 'kanji', 'sentence-furigana.json')
  const sentenceFixes = new Map(
    Object.entries(existsSync(sentenceFixPath) ? (JSON.parse(readFileSync(sentenceFixPath, 'utf8')) as Record<string, Record<string, string>>) : {}).map(([ja, m]) => [
      ja,
      new Map(Object.entries(m).map(([k, v]) => [k, parseFurigana(v)])),
    ]),
  )

  return function buildCourse(level: JlptLevel): Course {
    const levelK = levelKanji(level)
    const { covered, taught } = levelWords(level, levelK)
    const courseKanji: CourseKanji[] = levelK.map((k) => ({ ...k, highlights: k.readings.map((r) => highlightFor(k, r)) }))
    // The words a learner at this level knows override how the analyser splits or reads them.
    const lexicon = new Map<string, string>()
    for (const k of kanji.filter((x) => levelIndex(x.level) <= levelIndex(level)))
      for (const r of k.readings) if (r.example && !lexicon.has(r.example.word)) lexicon.set(r.example.word, toHiragana(r.example.reading))
    for (const w of words) if (levelIndex(w.level) <= levelIndex(level) && !lexicon.has(w.word)) lexicon.set(w.word, toHiragana(w.reading))
    const furiganaOf = (ja: string) =>
      applyRunFixes(
        sentenceFurigana(
          tokenizer.tokenize(ja).map((t) => ({ surface: t.surface_form, reading: t.reading && t.reading !== '*' ? t.reading : '' })),
          lexicon,
          readingsOf,
        ),
        fixes,
      )
    const withSentenceFixes = (ja: string) => {
      const f = furiganaOf(ja)
      const own = sentenceFixes.get(ja)
      // ヶ (as in 二ヶ月, 三ヶ所) is read か; learners need it spelled out like the kanji around it.
      return (own ? applyRunFixes(f, own, true) : f).map((p, i, all) => (p[0] === 'ヶ' && !p[1] && /^[\u3400-\u9fff]/u.test(all[i + 1]?.[0] ?? '') ? (['ヶ', 'か'] as typeof p) : p))
    }

    for (const k of courseKanji)
      k.readings = k.readings.map((r) => (r.example ? { ...r, example: { ...r.example, furigana: furiganaOfWord(r.example.word, r.example.reading) } } : r))
    const taughtWithFurigana = taught.map((w) => ({ ...w, furigana: furiganaOfWord(w.word, w.reading) }))
    const courseExamples = Object.fromEntries(
      levelK
        .filter((k) => examples[k.char])
        // Some source sentences spell a reading out in brackets, 年（とし）; furigana does that job now.
        .map((k) => [k.char, examples[k.char].map((e) => ({ ...e, ja: e.ja.replace(/（[ぁ-ゖ]+）/g, '') })).map((e) => ({ ...e, furigana: withSentenceFixes(e.ja) }))]),
    )
    const unread = [
      ...courseKanji.flatMap((k) => k.readings.flatMap((r) => (r.example?.furigana ? missingFurigana(r.example.furigana) : []))),
      ...taughtWithFurigana.flatMap((w) => missingFurigana(w.furigana)),
      ...Object.values(courseExamples).flatMap((list) => list.flatMap((e) => missingFurigana(e.furigana))),
    ]
    console.log(`${level} furigana: ${unread.length} kanji runs without a reading${unread.length ? `: ${unread.slice(0, 40).join(' ')}` : ''}`)
    console.log(`${level} course: ${courseKanji.length} kanji, ${taught.length} words taught, ${Object.keys(covered).length} covered, missing highlights ${courseKanji.flatMap((k) => k.highlights.filter((h) => !h)).length}`)
    // The covered words themselves, so Progress can show them; they are learned with their kanji.
    const coveredWords = Object.fromEntries(
      Object.keys(covered).map((id) => {
        const w = words.find((x) => x.id === id)!
        return [id, { word: w.word, reading: w.reading, meaning: w.meaning, furigana: furiganaOfWord(w.word, w.reading) }]
      }),
    )
    return { level, kanji: courseKanji, words: taughtWithFurigana, covered, coveredWords, examples: courseExamples }
  }
}
