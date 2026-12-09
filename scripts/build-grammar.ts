/**
 * Writes the grammar course from scripts/grammar/grammar-n5n4.json and grammar-n3.json (one file per level group, in level order):
 * - src/content/data/grammar.json: every pattern, with furigana over its example sentences
 *   and where the pattern sits in each (loaded only when grammar is used);
 * - src/content/data/grammar-index.json: id, level and pattern (with furigana over any kanji in it,
 *   from scripts/grammar/pattern-furigana.json), for Home and Progress.
 * Checks the source as it goes and stops on anything wrong.
 * - src/content/data/tatoeba-contributors.json: the Tatoeba usernames behind its sentences, for the Credits page.
 * Run: npx tsx scripts/build-grammar.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import kuromoji from 'kuromoji'
import { candidateReadings } from '../src/content/align'
import { applyFixes, missingFurigana, parseFurigana, sentenceFurigana } from '../src/content/furigana'
import { KANJI_RE, toHiragana } from '../src/content/kana'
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
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
  pattern: string
  meaning: string
  attach: string
  note: string
  order: number
  examples: SourceExample[]
  blank: { example: number; answer: string; choices: string[] }
}

const root = resolve(import.meta.dirname, '..')
const hasKanji = (s: string) => [...s].some((c) => KANJI_RE.test(c))
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8'))
const SOURCES = ['grammar-n5n4.json', 'grammar-n3.json', 'grammar-n2.json', 'grammar-n1.json']
const source = SOURCES.flatMap((f) => read<SourcePattern[]>(`scripts/grammar/${f}`))
// Tatoeba usernames by sentence id ('' for an orphan sentence), from scripts/build-tatoeba-authors.ts.
const authors = read<Record<string, string>>('scripts/grammar/tatoeba-authors.json')
const authorOf = (id: string) => {
  if (!id) return ''
  if (!(id in authors)) throw new Error(`No Tatoeba author recorded for sentence ${id}: run scripts/build-tatoeba-authors.ts`)
  return authors[id]
}
const kanji = read<Kanji[]>('src/content/data/kanji.json')
const words = read<Word[]>('src/content/data/words.json')

const byChar = new Map(kanji.map((k) => [k.char, k]))
const readingsOf = (c: string) => (byChar.has(c) ? candidateReadings(byChar.get(c)!) : [])
// Words a learner knows by the pattern's level decide how the analyser splits and reads them.
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
const lexicons = new Map(
  LEVELS.map((level) => {
    const known = LEVELS.slice(0, LEVELS.indexOf(level) + 1)
    // N5 and N4 patterns share one lexicon, as they always have.
    if (level === 'N5') known.push('N4')
    const lexicon = new Map<string, string>()
    for (const w of words) if (known.includes(w.level) && !lexicon.has(w.word)) lexicon.set(w.word, toHiragana(w.reading))
    return [level, lexicon]
  }),
)
const fixes = new Map(Object.entries(read<Record<string, string>>('scripts/furigana-fixes.json')).map(([k, v]) => [k, parseFurigana(v)]))
const tokenizer = await new Promise<kuromoji.Tokenizer<kuromoji.IpadicFeatures>>((done, fail) =>
  kuromoji.builder({ dicPath: join(root, 'node_modules', 'kuromoji', 'dict') }).build((err, t) => (err ? fail(err) : done(t))),
)
const furiganaOf = (ja: string, level: string): Furigana =>
  applyFixes(
    sentenceFurigana(
      tokenizer.tokenize(ja).map((t) => ({ surface: t.surface_form, reading: t.reading && t.reading !== '*' ? t.reading : '' })),
      lexicons.get(level)!,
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

// Readings over the kanji in the attach lines and notes, written and checked by hand: { "<text>": "<text with 漢[かん]字[じ] readings>" }.
const textFurigana = read<Record<string, string>>('scripts/grammar/text-furigana.json')
const usedTextFurigana = new Set<string>()
function textReadings(text: string | null, problems: string[], where: string): Furigana | undefined {
  if (!text || !hasKanji(text)) return undefined
  const written = textFurigana[text]
  if (!written) {
    problems.push(`${where}: add readings for "${text}" to scripts/grammar/text-furigana.json`)
    return undefined
  }
  usedTextFurigana.add(text)
  const f = parseFurigana(written)
  if (f.map(([t]) => t).join('') !== text) problems.push(`${where}: readings don't spell "${text}"`)
  missingFurigana(f).forEach((k) => problems.push(`${where}: no reading for ${k}`))
  return f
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
    // ヶ (as in 一ヶ月) is read か; spell it out like the kanji around it.
    const furigana = override(e.ja, furiganaOf(e.ja, p.level), problems).map((x, j, all) =>
      x[0] === 'ヶ' && !x[1] && /^[\u3400-\u9fff]/u.test(all[j + 1]?.[0] ?? '') ? (['ヶ', 'か'] as typeof x) : x,
    )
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
    return { ja: e.ja, en: e.en, furigana, at, form: e.form, sourceId: e.sourceId, enSourceId: e.enSourceId, author: authorOf(e.sourceId), enAuthor: authorOf(e.enSourceId) }
  })
  const attachFurigana = textReadings(p.attach, problems, `${p.id} attach`)
  const noteFurigana = textReadings(p.note, problems, `${p.id} note`)
  return {
    id: p.id,
    level: p.level,
    pattern: p.pattern,
    meaning: p.meaning,
    attach: p.attach,
    note: p.note,
    ...(attachFurigana && { attachFurigana }),
    ...(noteFurigana && { noteFurigana }),
    examples,
    blank,
  }
})

for (const t of Object.keys(textFurigana)) if (!usedTextFurigana.has(t)) problems.push(`readings for a text not in the course: ${t}`)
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
// Everyone whose sentences the course uses, for the Credits page; orphans counts sentences with no recorded author.
{
  const used = out.flatMap((p) => p.examples.flatMap((e) => [e.sourceId, e.enSourceId])).filter(Boolean)
  const names = [...new Set(used.map((id) => authors[id]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
  const orphans = new Set(used.filter((id) => !authors[id])).size
  writeFileSync(join(root, 'src/content/data/tatoeba-contributors.json'), JSON.stringify({ contributors: names, orphans }) + '\n')
}
console.log(`grammar: ${out.length} patterns, ${out.length * 3} examples`)
