/**
 * Writes the grammar course from scripts/grammar/grammar-n5n4.json:
 * - src/content/data/grammar.json: every pattern, with furigana over its example sentences
 *   and where the pattern sits in each (loaded only when grammar is used);
 * - src/content/data/grammar-index.json: id, level and pattern (with furigana over any kanji in it,
 *   from scripts/grammar/pattern-furigana.json), for Home and Progress.
 * Checks the source as it goes and stops on anything wrong.
 * Run: npx tsx scripts/build-grammar.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import kuromoji from 'kuromoji'
import { candidateReadings } from '../src/content/align'
import { applyFixes, missingFurigana, parseFurigana, sentenceFurigana } from '../src/content/furigana'
import { toHiragana } from '../src/content/kana'
import type { Furigana, Kanji, Word } from '../src/content/types'

interface SourceExample {
  ja: string
  en: string
  source: string
  sourceId: string
  enSourceId: string
  form: string
}
interface SourcePattern {
  id: string
  level: 'N5' | 'N4'
  pattern: string
  meaning: string
  attach: string
  note: string
  order: number
  examples: SourceExample[]
  blank: { example: number; answer: string; choices: string[] }
}

const root = resolve(import.meta.dirname, '..')
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8'))
const source = read<SourcePattern[]>('scripts/grammar/grammar-n5n4.json')
const kanji = read<Kanji[]>('src/content/data/kanji.json')
const words = read<Word[]>('src/content/data/words.json')

const byChar = new Map(kanji.map((k) => [k.char, k]))
const readingsOf = (c: string) => (byChar.has(c) ? candidateReadings(byChar.get(c)!) : [])
// Words a learner up to N4 knows decide how the analyser splits and reads them.
const lexicon = new Map<string, string>()
for (const w of words) if ((w.level === 'N5' || w.level === 'N4') && !lexicon.has(w.word)) lexicon.set(w.word, toHiragana(w.reading))
const fixes = new Map(Object.entries(read<Record<string, string>>('scripts/furigana-fixes.json')).map(([k, v]) => [k, parseFurigana(v)]))
const tokenizer = await new Promise<kuromoji.Tokenizer<kuromoji.IpadicFeatures>>((done, fail) =>
  kuromoji.builder({ dicPath: join(root, 'node_modules', 'kuromoji', 'dict') }).build((err, t) => (err ? fail(err) : done(t))),
)
const furiganaOf = (ja: string): Furigana =>
  applyFixes(
    sentenceFurigana(
      tokenizer.tokenize(ja).map((t) => ({ surface: t.surface_form, reading: t.reading && t.reading !== '*' ? t.reading : '' })),
      lexicon,
      readingsOf,
    ),
    fixes,
  )

// Readings checked by hand: for one sentence, or "*" for every sentence. Each replaces the pieces it covers.
const overrides = read<Record<string, Record<string, string>>>('scripts/grammar/furigana-overrides.json')
const usedOverrides = new Set<string>()
function override(ja: string, f: Furigana, problems: string[]): Furigana {
  let out = f
  const apply = (word: string, written: string, everywhere: boolean) => {
    const at = ja.indexOf(word)
    if (at < 0) return
    const next: Furigana = []
    let pos = 0
    let placed = false
    for (const piece of out) {
      const end = pos + piece[0].length
      if (end <= at || pos >= at + word.length) next.push(piece)
      else if (pos >= at && end <= at + word.length) {
        if (!placed) next.push(...parseFurigana(written))
        placed = true
      } else {
        // A fix for every sentence leaves a longer word alone (日本 in 日本語).
        if (!everywhere) problems.push(`${ja}: the fix for ${word} cuts through ${piece[0]}`)
        return
      }
      pos = end
    }
    if (!everywhere) usedOverrides.add(ja)
    out = next
  }
  for (const [word, written] of Object.entries(overrides['*'] ?? {})) apply(word, written, true)
  for (const [word, written] of Object.entries(overrides[ja] ?? {})) apply(word, written, false)
  return out
}

const problems: string[] = []
const unread = new Set<string>()
const ids = new Set<string>()
const out = source.map((p) => {
  if (ids.has(p.id)) problems.push(`${p.id}: repeated id`)
  ids.add(p.id)
  if (p.examples.length !== 3) problems.push(`${p.id}: ${p.examples.length} examples`)
  const { blank } = p
  if (new Set(blank.choices).size !== 4 || !blank.choices.includes(blank.answer)) problems.push(`${p.id}: choices`)
  if (p.examples[blank.example]?.form !== blank.answer) problems.push(`${p.id}: blank answer is not the example's form`)
  const examples = p.examples.map((e, i) => {
    const at = e.ja.indexOf(e.form)
    if (at < 0 || e.ja.indexOf(e.form, at + 1) >= 0) problems.push(`${p.id} example ${i + 1}: form must occur once`)
    const furigana = override(e.ja, furiganaOf(e.ja), problems)
    if (furigana.map(([t]) => t).join('') !== e.ja) problems.push(`${p.id} example ${i + 1}: furigana text differs`)
    // The form must start and end on a piece boundary or inside plain kana, so it can be marked or blanked.
    let pos = 0
    for (const [t, r] of furigana) {
      const end = pos + t.length
      if (r && ((at > pos && at < end) || (at + e.form.length > pos && at + e.form.length < end)))
        problems.push(`${p.id} example ${i + 1}: the form cuts through ${t}[${r}]`)
      pos = end
    }
    missingFurigana(furigana).forEach((k) => unread.add(k))
    return { ja: e.ja, en: e.en, furigana, at, form: e.form, sourceId: e.sourceId, enSourceId: e.enSourceId }
  })
  return { id: p.id, level: p.level, pattern: p.pattern, meaning: p.meaning, attach: p.attach, note: p.note, examples, blank }
})

for (const ja of Object.keys(overrides))
  if (ja !== '*' && !usedOverrides.has(ja)) problems.push(`furigana fix for a sentence not in the course: ${ja}`)
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
if (unread.size) console.log(`grammar furigana: kanji without a reading: ${[...unread].join(' ')}`)
// Readings over the kanji in pattern names, written by hand: names such as 受身形 are too short for the analyser.
const patternFurigana = new Map(Object.entries(read<Record<string, string>>('scripts/grammar/pattern-furigana.json')).map(([k, v]) => [k, parseFurigana(v)]))
const indexOf = (p: { id: string; level: string; pattern: string }) => {
  const f = patternFurigana.get(p.pattern)
  if (f && f.map(([t]) => t).join('') !== p.pattern) throw new Error(`pattern furigana doesn't spell ${p.pattern}`)
  if (!f && missingFurigana([[p.pattern]]).length) throw new Error(`pattern ${p.pattern} needs furigana in scripts/grammar/pattern-furigana.json`)
  return f ? { id: p.id, level: p.level, pattern: p.pattern, furigana: f } : { id: p.id, level: p.level, pattern: p.pattern }
}
const lines = (xs: unknown[]) => `[\n${xs.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`
writeFileSync(join(root, 'src/content/data/grammar.json'), lines(out))
writeFileSync(join(root, 'src/content/data/grammar-index.json'), lines(out.map(indexOf)))
console.log(`grammar: ${out.length} patterns, ${out.length * 3} examples`)
