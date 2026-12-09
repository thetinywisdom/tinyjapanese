# Credits

Komichi is built on freely licensed Japanese language data. Thank you to
everyone who made and maintains it.

| Source                                                                                                                                                        | Used for                                                                                  | Licence                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) (Electronic Dictionary Research and Development Group)                         | Word meanings and readings, and the words on the kana cards                               | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) (EDRDG)                                                                                    | Kanji meanings, readings, grades, JLPT levels                                             | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [KRADFILE](https://www.edrdg.org/krad/kradinf.html) (EDRDG)                                                                                                   | Kanji parts                                                                               | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Tanaka Corpus](https://www.edrdg.org/wiki/index.php/Tanaka_Corpus) (EDRDG)                                                                                   | Example sentences                                                                         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Tatoeba](https://tatoeba.org/) (Tatoeba contributors; each sentence's author is named beside it, and all are listed on the Credits page)                     | Grammar example sentences and their English translations; each sentence links to its page | [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) |
| [JmdictFurigana](https://github.com/Doublevil/JmdictFurigana) (Doublevil)                                                                                     | Which kana go over which kanji in N2 and N1 words                                         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [JLPT Resources](http://www.tanos.co.uk/jlpt/) (Jonathan Waller), via [yomichan-jlpt-vocab](https://github.com/stephenmk/yomichan-jlpt-vocab) (Stephen Kraus) | Word levels (unofficial: there are no official JLPT word lists)                           | [CC BY](https://creativecommons.org/licenses/by/4.0/)           |
| [KanjiVG](https://kanjivg.tagaini.net/) (copyright © 2009–2026 Ulrich Apel)                                                                                   | Stroke order                                                                              | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic) (Yoshimichi Ohira)                                                                       | Japanese typeface                                                                         | [SIL OFL 1.1](https://openfontlicense.org/)                     |
| [Allo](https://allo.joshpuckett.me/) (Josh Puckett, adapted from [Inter](https://github.com/rsms/inter) by The Inter Project Authors)                         | Latin typeface                                                                            | [SIL OFL 1.1](https://openfontlicense.org/)                     |

The content derived from these sources (`src/content/data/`) is shared under
CC BY-SA 4.0. The grammar explanations (meaning, how it attaches, notes) were
written for Komichi; the example sentences in `src/content/data/grammar.json`
keep their Tatoeba numbers (`sourceId`, and `enSourceId` for the translation).
An empty `enSourceId` marks an English line rewritten for Komichi to match the
Japanese more closely; an empty `sourceId` marks a sentence written for Komichi.

The EDRDG files are used under the [EDRDG licence](https://www.edrdg.org/edrdg/licence.html).
Komichi isn't endorsed by EDRDG, Tatoeba, KanjiVG or any source listed here.
The font licences ship with the fonts: [public/fonts/OFL.txt](public/fonts/OFL.txt)
(Zen Maru Gothic) and [public/fonts/OFL-Allo.txt](public/fonts/OFL-Allo.txt) (Allo and Inter).

Each file in `src/content/data/`, with its source and licence, is listed in
[src/content/data/LICENSE](src/content/data/LICENSE). How the data is refreshed
from the sources' latest versions: [docs/data-refresh.md](docs/data-refresh.md).

## Open-source software

Every build writes `third-party-licences.txt` beside the app (and the site), with
each bundled package's licence and copyright notice; the Credits page links to it.
The build stops if a package has no licence, or a GPL, AGPL or non-commercial one
(see `licences.config.ts`).
