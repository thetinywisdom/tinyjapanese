/**
 * Builds src/content/data/kana.json: the kana course, hiragana then katakana,
 * each kana with a word from the app's word list (JMdict) that uses it.
 *
 *   npx tsx scripts/build-kana.ts [path-to-JMdict_e.gz]
 *
 * With JMdict (cached in fonts-src/), a kana no word in the list uses gets a
 * common word from the full dictionary instead.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { toKatakana } from 'wanakana'
import type { Kana, Word } from '../src/content/types'

const root = resolve(import.meta.dirname, '..')
const words = JSON.parse(readFileSync(join(root, 'src/content/data/words.json'), 'utf8')) as Word[]

/** Lessons in teaching order, each a row (or two rows of combinations) of the kana table. */
const ROWS = [
  'あいうえお',
  'かきくけこ',
  'さしすせそ',
  'たちつてと',
  'なにぬねの',
  'はひふへほ',
  'まみむめも',
  'やゆよ',
  'らりるれろ',
  'わをん',
  'がぎぐげご',
  'ざじずぜぞ',
  'だぢづでど',
  'ばびぶべぼ',
  'ぱぴぷぺぽ',
  'きゃきゅきょしゃしゅしょ',
  'ちゃちゅちょにゃにゅにょ',
  'ひゃひゅひょみゃみゅみょ',
  'りゃりゅりょぎゃぎゅぎょ',
  'じゃじゅじょびゃびゅびょ',
  'ぴゃぴゅぴょ',
]
const SMALL = new Set([...'ゃゅょ'])
const split = (row: string) =>
  [...row].reduce<string[]>((out, c) => (SMALL.has(c) ? [...out.slice(0, -1), out[out.length - 1] + c] : [...out, c]), [])

const ROMAJI: Record<string, string> = Object.fromEntries(
  `あ a い i う u え e お o か ka き ki く ku け ke こ ko さ sa し shi す su せ se そ so た ta ち chi つ tsu て te と to
   な na に ni ぬ nu ね ne の no は ha ひ hi ふ fu へ he ほ ho ま ma み mi む mu め me も mo や ya ゆ yu よ yo
   ら ra り ri る ru れ re ろ ro わ wa を o ん n が ga ぎ gi ぐ gu げ ge ご go ざ za じ ji ず zu ぜ ze ぞ zo
   だ da ぢ ji づ zu で de ど do ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po
   きゃ kya きゅ kyu きょ kyo しゃ sha しゅ shu しょ sho ちゃ cha ちゅ chu ちょ cho にゃ nya にゅ nyu にょ nyo
   ひゃ hya ひゅ hyu ひょ hyo みゃ mya みゅ myu みょ myo りゃ rya りゅ ryu りょ ryo ぎゃ gya ぎゅ gyu ぎょ gyo
   じゃ ja じゅ ju じょ jo びゃ bya びゅ byu びょ byo ぴゃ pya ぴゅ pyu ぴょ pyo`
    .trim()
    .split(/\s+/)
    .reduce<string[][]>((pairs, x, i) => (i % 2 ? (pairs[pairs.length - 1].push(x), pairs) : [...pairs, [x]]), []),
)

/** Common kana-only words from JMdict (marked ichi1, news1 or spec1), with their first gloss. */
function commonKanaWords(path: string | undefined): { text: string; meaning: string }[] {
  if (!path) return []
  const xml = gunzipSync(readFileSync(resolve(path))).toString('utf8')
  const out: { text: string; meaning: string }[] = []
  for (const [, body] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const gloss = /<gloss>([^<]*)<\/gloss>/.exec(body)?.[1]
    if (!gloss) continue
    for (const [, r] of body.matchAll(/<r_ele>([\s\S]*?)<\/r_ele>/g)) {
      const reb = /<reb>([^<]*)<\/reb>/.exec(r)?.[1]
      if (reb && /<re_pri>(ichi1|news1|spec1)<\/re_pri>/.test(r)) out.push({ text: reb, meaning: gloss })
    }
  }
  return out
}
const dictionary = commonKanaWords(process.argv[2])

const LEVEL_RANK: Record<string, number> = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 }
const KATAKANA_WORD = /^[ァ-ヶー]+$/
/** A small kana right after this one would make it a different sound: き in きゃ. */
const usesAlone = (text: string, char: string) => {
  for (let i = text.indexOf(char); i >= 0; i = text.indexOf(char, i + 1)) {
    const next = text[i + char.length]
    if (!next || !'ゃゅょャュョ'.includes(next)) return true
  }
  return false
}

/** The plainest common word that uses the kana: most common level, then starting with it, then shortest. */
function exampleFor(char: string, script: Kana['script']): Kana['example'] {
  const candidates = words
    .map((w) => ({ w, text: script === 'hiragana' ? w.reading : w.word }))
    .filter(({ w, text }) => (script === 'hiragana' ? /^[ぁ-ゖー]+$/.test(text) : KATAKANA_WORD.test(w.word)) && usesAlone(text, char))
    .filter(({ text }) => [...text].length >= 2 && [...text].length <= 6)
  candidates.sort(
    (a, b) =>
      LEVEL_RANK[a.w.level] - LEVEL_RANK[b.w.level] ||
      Number(!a.text.startsWith(char)) - Number(!b.text.startsWith(char)) ||
      [...a.text].length - [...b.text].length ||
      a.w.id.localeCompare(b.w.id),
  )
  const best = candidates[0]
  if (!best) {
    const pattern = script === 'hiragana' ? /^[ぁ-ゖー]+$/ : KATAKANA_WORD
    const fallback = dictionary
      .filter(({ text }) => pattern.test(text) && usesAlone(text, char) && [...text].length >= 2 && [...text].length <= 6)
      .sort(
        (a, b) =>
          Number(!a.text.startsWith(char)) - Number(!b.text.startsWith(char)) ||
          [...a.text].length - [...b.text].length ||
          a.text.localeCompare(b.text),
      )[0]
    return fallback ? { kana: fallback.text, meaning: fallback.meaning.replace(/\s*\([^)]*\)/g, '').trim() } : null
  }
  // A short gloss: the first sense, without notes in brackets.
  const meaning = best.w.meaning
    .split(';')[0]
    .replace(/\s*\([^)]*\)/g, '')
    .trim()
  return { kana: best.text, meaning }
}

const kana: Kana[] = (['hiragana', 'katakana'] as const).flatMap((script) =>
  ROWS.flatMap((row) => {
    const chars = split(row)
    return chars.map((h): Kana => {
      const char = script === 'hiragana' ? h : toKatakana(h)
      return {
        char,
        romaji: ROMAJI[h],
        script,
        row: script === 'hiragana' ? chars[0] : toKatakana(chars[0]),
        ...(script === 'katakana' && { twin: h }),
        example: exampleFor(char, script),
      }
    })
  }),
)

writeFileSync(join(root, 'src/content/data/kana.json'), `[\n${kana.map((k) => JSON.stringify(k)).join(',\n')}\n]\n`)
console.log(`kana.json: ${kana.length} kana, ${kana.filter((k) => !k.example).length} without an example word`)
