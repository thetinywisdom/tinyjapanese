# Refreshing the lesson data

The EDRDG licence asks anyone using its files to have "a procedure for regular
updating of the data from the most recent versions". This is ours. Run it
**every quarter** (January, April, July, October), and whenever a source
announces a fix we want. It is a manual procedure for now; nothing runs it
automatically.

Each step rebuilds files in `src/content/data/` from a fresh copy of a source.
The build scripts check what they write and stop on anything wrong, so a
refresh that changes something we rely on fails loudly rather than shipping.

## 1. Fetch the latest sources

Keep downloads outside the repository (for example in `~/komichi-sources/`).

| Source         | Where                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| JMdict         | https://www.edrdg.org/pub/Nihongo/JMdict_e.gz (the English-only edition: Komichi uses no non-English glosses)                                       |
| KANJIDIC2      | https://www.edrdg.org/kanjidic/kanjidic2.xml.gz (Komichi uses no SKIP codes, which have their own licence)                                          |
| KRADFILE       | https://www.edrdg.org/krad/kradinf.html                                                                                                             |
| Tanaka Corpus  | https://www.edrdg.org/wiki/index.php/Tanaka_Corpus                                                                                                  |
| JmdictFurigana | https://github.com/Doublevil/JmdictFurigana/releases (latest release)                                                                               |
| JLPT lists     | https://github.com/stephenmk/yomichan-jlpt-vocab                                                                                                    |
| KanjiVG        | `git clone --depth 1 https://github.com/KanjiVG/kanjivg`                                                                                            |
| Tatoeba        | https://downloads.tatoeba.org/exports/per_language/jpn/jpn_sentences_detailed.tsv.bz2 and the same for `eng` (unpack both with `bunzip2`)            |

## 2. Rebuild

Run from the repository root, in this order:

```sh
npx tsx scripts/build-content.ts <path-to-earlier-repo> <path-to-JMdict_e.gz>   # kanji, words, examples (N5–N3)
npx tsx scripts/build-upper.ts                                                  # N2 and N1 courses
npx tsx scripts/build-verbs.ts                                                  # verbs
npx tsx scripts/build-kana.ts                                                   # kana
npx tsx scripts/build-strokes.ts <path-to-kanjivg-checkout>                     # stroke order
npx tsx scripts/build-tatoeba-authors.ts <jpn_sentences_detailed.tsv> <eng_sentences_detailed.tsv>
npx tsx scripts/build-grammar.ts                                                # grammar, sentence authors, contributors list
```

`build-tatoeba-authors.ts` stops if a sentence the course uses has been deleted
from Tatoeba. Replace that example in `scripts/grammar/` and run it again.

## 3. Check and ship

1. `git diff --stat src/content/data` to see what changed. Read a sample of
   the changed meanings and sentences, as a learner would see them.
2. `npm test` and `npx playwright test --trace off`.
3. If a source changed its licence or its credit line, update
   `src/pages/Credits.tsx`, `CREDITS.md` and `src/content/data/LICENSE` to match.
4. Open a pull request titled "Refresh lesson data (YYYY-MM)", listing the
   versions or dates of each source used.

## Last refresh

| Source           | Version used                    |
| ---------------- | ------------------------------- |
| Tatoeba exports  | 2026-12-09 (sentence authors)   |
| Everything else  | As first built; not yet refreshed |
