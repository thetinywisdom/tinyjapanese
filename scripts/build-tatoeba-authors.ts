/**
 * Writes scripts/grammar/tatoeba-authors.json: the Tatoeba username for every sentence the
 * grammar course uses (its sourceId and enSourceId), so each example can credit its author,
 * as Tatoeba's CC BY licence asks. An empty string marks an orphan sentence (no recorded author).
 *
 * Needs Tatoeba's per-language "sentences_detailed" exports, unpacked:
 *   https://downloads.tatoeba.org/exports/per_language/jpn/jpn_sentences_detailed.tsv.bz2
 *   https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences_detailed.tsv.bz2
 * Run: npx tsx scripts/build-tatoeba-authors.ts <jpn_sentences_detailed.tsv> <eng_sentences_detailed.tsv>
 * Then rebuild the course: npx tsx scripts/build-grammar.ts
 */
import { createReadStream, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'

const root = resolve(import.meta.dirname, '..')
const files = process.argv.slice(2)
if (files.length === 0) throw new Error('Pass the paths of the jpn and eng sentences_detailed.tsv exports.')

const SOURCES = ['grammar-n5n4.json', 'grammar-n3.json', 'grammar-n2.json', 'grammar-n1.json']
const wanted = new Set<string>()
for (const f of SOURCES)
  for (const p of JSON.parse(readFileSync(join(root, 'scripts/grammar', f), 'utf8')) as { examples: { sourceId: string; enSourceId: string }[] }[])
    for (const e of p.examples) for (const id of [e.sourceId, e.enSourceId]) if (id) wanted.add(id)

const authors: Record<string, string> = {}
for (const file of files) {
  // Columns: id, lang, text, username (\N when orphaned), added, modified.
  for await (const line of createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity })) {
    const tab = line.indexOf('\t')
    const id = line.slice(0, tab)
    if (!wanted.has(id)) continue
    const user = line.split('\t')[3]
    authors[id] = !user || user === '\\N' ? '' : user
  }
}
const missing = [...wanted].filter((id) => !(id in authors))
if (missing.length) throw new Error(`Not in the exports (deleted on Tatoeba?): ${missing.join(', ')}`)

const sorted = Object.fromEntries(Object.entries(authors).sort(([a], [b]) => Number(a) - Number(b)))
writeFileSync(join(root, 'scripts/grammar/tatoeba-authors.json'), JSON.stringify(sorted, null, 0).replace(/,"/g, ',\n"') + '\n')
const orphans = Object.values(sorted).filter((u) => !u).length
console.log(`tatoeba authors: ${Object.keys(sorted).length} sentences, ${new Set(Object.values(sorted).filter(Boolean)).size} contributors, ${orphans} orphans`)
