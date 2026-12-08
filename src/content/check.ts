import { toHiragana } from './kana'
import { STAND_INS } from './stand-ins'
import { JLPT_LEVELS, type JlptLevel, type Kanji, type Problem, type Word } from './types'

const VOICED: Record<string, string[]> = {}
const ROWS: [string, string, string?][] = [
  ['かきくけこ', 'がぎぐげご'],
  ['さしすせそ', 'ざじずぜぞ'],
  ['たちつてと', 'だぢづでど'],
  ['はひふへほ', 'ばびぶべぼ', 'ぱぴぷぺぽ'],
]
for (const [plain, voiced, half] of ROWS) {
  ;[...plain].forEach((ch, i) => {
    VOICED[ch] = [voiced[i], ...(half ? [half[i]] : [])]
  })
}
const SMALL_TSU_ENDINGS = new Set(['く', 'き', 'つ', 'ち'])

/**
 * The forms a reading can take inside a word: as written, with its first
 * sound voiced (ほん → ぼん, ぽん), or with its last sound shortened to っ
 * (いち → いっ).
 */
export function soundVariants(kana: string): string[] {
  const out = [kana]
  const first = kana[0]
  for (const v of VOICED[first] ?? []) out.push(v + kana.slice(1))
  const last = kana[kana.length - 1]
  if (kana.length > 1 && SMALL_TSU_ENDINGS.has(last)) out.push(kana.slice(0, -1) + 'っ')
  return out
}

const TEACH_FIRST: ReadonlySet<JlptLevel> = new Set(['N5', 'N4', 'N3', 'N2', 'N1'])

export function checkContent(kanji: Kanji[], words: Word[]): Problem[] {
  const problems: Problem[] = []
  const add = (severity: Problem['severity'], code: string, item: string, message: string) =>
    problems.push({ severity, code, item, message })

  const seen = new Set<string>()
  for (const k of kanji) {
    if (seen.has(k.char)) add('error', 'duplicate-kanji', k.char, `${k.char} appears more than once`)
    seen.add(k.char)
    if (!JLPT_LEVELS.includes(k.level)) add('error', 'bad-level', k.char, `${k.char} has level ${k.level}`)
    if (TEACH_FIRST.has(k.level) && !k.teachable)
      add('error', 'not-teachable', k.char, `${k.char} (${k.level}) has a reading with no example word`)
    for (const part of k.parts) {
      if (part.char in STAND_INS)
        add('error', 'stand-in-part', k.char, `${k.char} lists the stand-in ${part.char} as a part`)
    }
    for (const r of k.readings) {
      if (!r.example) continue
      if (TEACH_FIRST.has(k.level) && !r.example.meaning)
        add('error', 'missing-example-meaning', k.char, `example ${r.example.word} for ${r.kana} has no meaning`)
      if (!r.example.word.includes(k.char)) {
        add('error', 'example-missing-kanji', k.char, `example ${r.example.word} for ${r.kana} does not contain ${k.char}`)
        continue
      }
      const reading = toHiragana(r.example.reading)
      const kana = toHiragana(r.kana)
      if (![kana, ...verbStems(kana)].some((f) => soundVariants(f).some((v) => reading.includes(v))))
        add('error', 'example-reading-mismatch', k.char, `${r.kana} does not appear in ${r.example.word} (${r.example.reading})`)
    }
  }

  const seenWords = new Set<string>()
  for (const w of words) {
    if (seenWords.has(w.id)) add('error', 'duplicate-word', w.id, `word ${w.id} (${w.word}) appears more than once`)
    seenWords.add(w.id)
    if (!JLPT_LEVELS.includes(w.level)) add('error', 'bad-level', w.id, `${w.word} has level ${w.level}`)
    const unknown = w.kanji.filter((c) => !seen.has(c))
    if (unknown.length)
      add('warning', 'unknown-kanji-in-word', w.id, `${w.word} uses kanji with no entry: ${unknown.join(' ')}`)
  }
  return problems
}

const STEM: Record<string, string> = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' }

/** A kun verb's stem forms, as compounds use them (繰る → くり in 繰り返す, 受ける → うけ in 下請け). */
export function verbStems(kana: string): string[] {
  const last = kana.slice(-1)
  const out: string[] = []
  if (last in STEM && kana.length > 1) out.push(kana.slice(0, -1) + STEM[last])
  if (last === 'る' && kana.length > 2) out.push(kana.slice(0, -1))
  return out
}
