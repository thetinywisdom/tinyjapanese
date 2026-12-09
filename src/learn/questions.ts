import { soundVariants } from '@/content/check'
import { toHiragana } from '@/content/kana'
import kanaCourse from '@/content/kana-course'
import alsoAccepted from '@/content/data/also-accepted.json'
import meaningShares from '@/content/data/meaning-shares.json'
import type { CourseKanji, Furigana, Highlight, Kana, Word } from '@/content/types'
import { shuffle, type Rng } from './random'
import type { GrammarBlankQuestion } from './grammar'
import type { VerbFormQuestion } from './verbs'

export interface ReadingQuestion {
  type: 'reading'
  itemId: string
  kanji: string
  word: string
  wordReading: string
  wordMeaning: string
  highlight: Highlight
  /** Readings over the word’s kanji; the part asked about hides its own. */
  furigana?: Furigana
  /** Answers that are right: the sound in the word, the stored reading, and for a lone kanji all its readings. */
  accepted: string[]
  /** The kanji’s other readings: typing one gets a gentle note, not a miss. */
  others: string[]
}

export interface WordReadingQuestion {
  type: 'word-reading'
  itemId: string
  word: string
  accepted: string[]
  meaning: string
}

export interface MeaningQuestion {
  type: 'meaning'
  itemId: string
  prompt: string
  choices: string[]
  answer: string
  /** Readings over a word prompt. A kanji on its own has several, so it has none. */
  furigana?: Furigana
}

/** Type the sound of a kana. */
export interface KanaSoundQuestion {
  type: 'kana-sound'
  itemId: string
  kana: string
  romaji: string
  /** As hiragana: the kana, and for ぢ, づ and を the kana that sounds the same. */
  accepted: string[]
}

/** Pick the kana for a sound, from four of the same script. */
export interface KanaPickQuestion {
  type: 'kana-pick'
  itemId: string
  romaji: string
  choices: string[]
  answer: string
}

export type Question = ReadingQuestion | WordReadingQuestion | MeaningQuestion | KanaSoundQuestion | KanaPickQuestion | VerbFormQuestion | GrammarBlankQuestion

/** The questions answered by typing. */
export type TypedQuestion = ReadingQuestion | WordReadingQuestion | KanaSoundQuestion | VerbFormQuestion

/**
 * Second readings that are just as right for what the app shows (白髪 しらが or はくはつ, 斑 ぶち or まだら), from the
 * Language Expert's list in src/content/data/also-accepted.json. They are only accepted as answers, never taught or shown.
 * Words by id; kanji only when the question is the kanji on its own.
 */
const ALSO = alsoAccepted as { words: Record<string, string[]>; kanji: Record<string, string[]> }

export const kanjiId = (char: string) => `kanji:${char}`
export const kanaId = (char: string) => `kana:${char}`
export const wordId = (id: string) => `word:${id}`

export function readingQuestions(k: CourseKanji): ReadingQuestion[] {
  const all = k.readings.map((r) => toHiragana(r.kana))
  return k.readings.flatMap((r, i) => {
    const h = k.highlights[i]
    if (!r.example || !h) return []
    const kana = toHiragana(r.kana)
    const accepted = new Set([h.sound, kana])
    // A kanji on its own takes each reading that stands on its own: not one that needs kana after
    // it (上 alone is never あがる), nor a voiced form heard only inside a word (日 alone is never び).
    if (r.example.word === k.char) {
      for (const a of ALSO.kanji[k.char] ?? []) accepted.add(a)
      k.readings.forEach((other, j) => {
        const a = toHiragana(other.kana)
        const span = k.highlights[j]
        const needsKana =
          span !== null &&
          span !== undefined &&
          span.end - span.start > 1 &&
          [...(other.example?.word ?? '')].length === span.end - span.start
        const voiced = all.some((b) => b !== a && soundVariants(b).includes(a))
        if (!needsKana && !voiced) accepted.add(a)
      })
    }
    const others = new Set(all.filter((a) => a !== kana).flatMap((a) => soundVariants(a)))
    for (const a of accepted) others.delete(a)
    return [
      {
        type: 'reading' as const,
        itemId: kanjiId(k.char),
        kanji: k.char,
        word: r.example.word,
        wordReading: r.example.reading,
        wordMeaning: r.example.meaning ?? '',
        highlight: h,
        furigana: r.example.furigana,
        accepted: [...accepted],
        others: [...others],
      },
    ]
  })
}

/**
 * One gloss item as a learner reads it: no case, one kind of ellipsis, hyphens as spaces, one space between words,
 * no leading "to", "be", "the" or "a", however many ("to be sold out" is "sold out"), and no plural "s":
 * a final "s" goes from every word that doesn't end in "ss" ("the streets" is "street", "glass" stays).
 * Japanese doesn't mark plural, so "brains" and "brain" mean the same. A word that comes out wrong ("news" is "new")
 * only filters out one more choice.
 */
const plain = (x: string) =>
  x
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(?:(?:to|be|the|an?) )+/, '')
    .replace(/(?<!s)s\b/g, '')

/**
 * The words of a meaning as a learner reads them, so two glosses that mean the same are never both choices.
 * "to leave" and "leave (a place)" are both "leave"; "correspond (to)" is both "correspond" and "correspond to";
 * "be luxuriant" is "luxuriant"; "pitch-black" is "pitch black"; "brains" is "brain". It only ever adds matches, so it can only filter out more.
 */
const glossItems = (m: string) =>
  m
    .toLowerCase()
    .replaceAll('...', '…')
    .replaceAll('-', ' ')
    // Split on ; and , but not inside parentheses.
    .split(/[;,](?![^(]*\))/)
    .flatMap((x) => [plain(x.replace(/\([^)]*\)/g, ' ')), plain(x.replace(/[()]/g, ''))])
    .filter((w, i, all) => w && all.indexOf(w) === i)

/**
 * Items a gloss shares without showing them. A noun's gloss stays a noun ("borrowing; debt"), yet 借り still
 * shares "borrow" with 借りる, so the two are never both choices. Keyed by the whole gloss as shown.
 */
const HIDDEN: Record<string, string[]> = meaningShares

export const meaningWords = (m: string) => [...new Set([...glossItems(m), ...(Object.hasOwn(HIDDEN, m) ? HIDDEN[m] : []).flatMap(glossItems)])]

/** The right meaning plus three others, never two that share a word. */
export function meaningQuestion(itemId: string, prompt: string, answer: string, pool: string[], rng: Rng): MeaningQuestion {
  const used = new Set(meaningWords(answer))
  const picked: string[] = []
  for (const m of shuffle([...new Set(pool)], rng)) {
    if (picked.length === 3) break
    const ws = meaningWords(m)
    if (m === answer || ws.some((w) => used.has(w))) continue
    picked.push(m)
    for (const w of ws) used.add(w)
  }
  return { type: 'meaning', itemId, prompt, choices: shuffle([answer, ...picked], rng), answer }
}

export function wordQuestions(w: Word, pool: string[], rng: Rng): Question[] {
  const id = wordId(w.id)
  return [
    { type: 'word-reading', itemId: id, word: w.word, accepted: [...new Set([toHiragana(w.reading), ...(ALSO.words[w.id] ?? [])])], meaning: w.meaning },
    { ...meaningQuestion(id, w.word, w.meaning, pool, rng), furigana: w.furigana },
  ]
}

/** Kana that are easy to mix up, each listed with the ones it looks like. */
const LOOKALIKES = [
  'シツ',
  'ソンリ',
  'ぬめ',
  'われね',
  'はほ',
  'さきち',
  'いり',
  'あおめ',
  'クワケタ',
  'ウワフ',
  'コユロ',
  'チテ',
  'ナメ',
  'ルレ',
  'るろ',
  'まも',
  'こに',
  'けは',
  'くへ',
  'ツシ',
  'ノメ',
  'ヌス',
  'セヒ',
]
const lookalikes = (c: string) => [...new Set(LOOKALIKES.filter((g) => g.includes(c)).flatMap((g) => [...g]))].filter((x) => x !== c)

/** Sounds typed for a kana that are right too: ぢ, づ and を sound like じ, ず and お. */
const SAME_SOUND: Record<string, string> = { ぢ: 'じ', づ: 'ず', を: 'お' }

/** Type its sound, and pick it from four kana of the same script, lookalikes first. */
export function kanaQuestions(k: Kana, rng: Rng): Question[] {
  const id = kanaId(k.char)
  const h = toHiragana(k.char)
  const sameSound = [...h].map((c) => SAME_SOUND[c] ?? c).join('')
  const pool = kanaCourse.filter((x) => x.script === k.script && x.romaji !== k.romaji && [...x.char].length === [...k.char].length)
  const near = shuffle(
    lookalikes(k.char).filter((c) => pool.some((x) => x.char === c)),
    rng,
  ).slice(0, 2)
  const rest = shuffle(
    pool.map((x) => x.char).filter((c) => !near.includes(c)),
    rng,
  )
  const choices = shuffle([k.char, ...near, ...rest].slice(0, 4), rng)
  return [
    { type: 'kana-sound', itemId: id, kana: k.char, romaji: k.romaji, accepted: [...new Set([h, sameSound])] },
    { type: 'kana-pick', itemId: id, romaji: k.romaji, choices, answer: k.char },
  ]
}
