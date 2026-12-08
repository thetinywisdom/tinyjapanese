# Credits

Komichi is built on freely licensed Japanese language data. Thank you to
everyone who made and maintains it.

| Source                                                                                                                                                        | Used for                                                                                  | Licence                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) (Electronic Dictionary Research and Development Group)                         | Word meanings and readings, and the words on the kana cards                               | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) (EDRDG)                                                                                    | Kanji meanings, readings, grades, JLPT levels                                             | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [KRADFILE](https://www.edrdg.org/krad/kradinf.html) (EDRDG)                                                                                                   | Kanji parts                                                                               | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Tanaka Corpus](https://www.edrdg.org/wiki/index.php/Tanaka_Corpus) (EDRDG)                                                                                   | Example sentences                                                                         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Tatoeba](https://tatoeba.org/) (Tatoeba contributors)                                                                                                        | Grammar example sentences and their English translations; each sentence links to its page | [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) |
| [JmdictFurigana](https://github.com/Doublevil/JmdictFurigana) (Doublevil)                                                                                     | Which kana go over which kanji in N2 and N1 words                                         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [JLPT Resources](http://www.tanos.co.uk/jlpt/) (Jonathan Waller), via [yomichan-jlpt-vocab](https://github.com/stephenmk/yomichan-jlpt-vocab) (Stephen Kraus) | Word levels                                                                               | [CC BY](https://creativecommons.org/licenses/by/4.0/)           |
| [KanjiVG](https://kanjivg.tagaini.net/) (Ulrich Apel)                                                                                                         | Stroke order                                                                              | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic) (Yoshimichi Ohira)                                                                       | Japanese typeface                                                                         | [SIL OFL 1.1](https://openfontlicense.org/)                     |
| [Allo](https://allo.joshpuckett.me/) (Josh Puckett)                                                                                                           | Latin typeface                                                                            | [SIL OFL 1.1](https://openfontlicense.org/)                     |

The content derived from these sources (`src/content/data/`) is shared under
CC BY-SA 4.0. The grammar explanations (meaning, how it attaches, notes) were
written for Komichi; the example sentences in `src/content/data/grammar.json`
keep their Tatoeba numbers (`sourceId`, and `enSourceId` for the translation).
An empty `enSourceId` marks an English line rewritten for Komichi to match the
Japanese more closely; an empty `sourceId` marks a sentence written for Komichi.
