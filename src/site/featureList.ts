import { parseJapanese, type Part } from './furigana'
import grammar from './screens/grammar.webp'
import kanji from './screens/kanji.webp'
import level from './screens/level.webp'
import progress from './screens/progress.webp'
import ta from './screens/ta.webp'
import trace from './screens/trace.webp'
import wallGrammar from './screens/wall-grammar.webp'
import wallKana from './screens/wall-kana.webp'
import wallVerbs from './screens/wall-verbs.webp'
import wallWords from './screens/wall-words.webp'
import why from './screens/why.webp'
import words from './screens/words.webp'
import today from './screens/today.webp'

/** The app's home screen. It's also beside the last form. */
export const TODAY = today

/** A tile as on the app's Progress page. m: Mastered, l: Learning, n: Not started. */
/** m: Mastered, g: Mastered and gold, a level that was passed. l: Learning. n: Not started. */
type Tile = { text: Part[]; state: 'm' | 'g' | 'l' | 'n' }
/** together: the last words of the title, when they have to stay on one line. */
/** slides: more pictures, shown one after the other after `screen` (Progress: its walls). */
export type Feature = { name: string; title: string; together?: string; text: string; tiles: Tile[]; screen: string; alt: string; slides?: { screen: string; alt: string }[] }

/** "晴:l 〜を:m": each tile's text, then its state. */
const tiles = (source: string): Tile[] =>
  source.split(' ').map((tile) => {
    const [text, state] = tile.split(':')
    return { text: parseJapanese(text), state: state as Tile['state'] }
  })

/** What's in the app, in the order the page shows it (Brian's order, Dec 17; Your answers after Review and Practice). The pictures are the app's own screens, 375 × 812. */
export const FEATURES: Feature[] = [
  {
    name: 'Find your level',
    title: 'Start at your level',
    text: 'A level check finds your level, and your lessons start there.',
    tiles: tiles('日:g 心:l 馬:n'),
    screen: level,
    alt: 'The result of a level check: you know N5 verb forms, and N5 is gold. Your lessons start with N4 verb forms.',
  },
  {
    name: 'Review and Practice',
    title: 'Review what you learned before you forget it',
    text: 'Review brings back what you’re most likely to forget, up to 10 at a time. In Practice, you choose what to work on.',
    tiles: tiles('一:l 二:l 三:l'),
    screen: today,
    alt: 'Today, the app’s home screen: Review, Kana, Kanji, Words, Verb forms and Grammar.',
  },
  {
    name: 'Your answers',
    title: 'See why an answer isn’t right',
    text: 'Nobimichi shows your answer, the right one and why.',
    tiles: tiles('晴:l'),
    screen: why,
    alt: 'In 快晴, clear weather, 晴 is read せい. You typed かいはれ. The hint: 晴 can be read せい, like 青 in 青年.',
  },
  {
    name: 'Kanji',
    title: 'Remember kanji with',
    together: 'your imagination',
    text: 'Each N5 and N4 kanji has a short text that helps you imagine its meaning and remember it.',
    tiles: tiles('時:m 晴:l'),
    screen: kanji,
    alt: 'The kanji 時, time or hour. Imagine a temple bell that rings as the sun moves: it tells the time.',
  },
  {
    name: 'Verb forms',
    title: 'Turn “eat” into “ate”, “can eat” and “let’s eat”',
    text: 'Learn 16 verb forms and practice them with 100 verbs.',
    tiles: tiles('〜ます:m 〜た:l'),
    screen: ta,
    alt: 'The plain past, 〜た: did something. 食べる becomes 食べた, with more verbs under it.',
  },
  {
    name: 'Grammar',
    title: 'See how each pattern is used',
    text: 'Every grammar pattern comes with its meaning, how to build it and example sentences.',
    tiles: tiles('〜を:m 〜も:l'),
    screen: grammar,
    alt: 'The pattern 〜を. を comes after the thing you do something to: what you eat, read or watch. Under it, an explanation and 2 example sentences, such as 魚を食べる, I eat fish.',
  },
  {
    name: 'Words',
    title: 'Read words with the kanji',
    together: 'you know',
    text: 'Every kanji comes with a word that uses it, and more words follow when you know their kanji.',
    tiles: tiles('一人[ひとり]:m 食[た]べる:l'),
    screen: words,
    alt: 'The word 一人, one person or being alone, with its 2 kanji, 一 and 人.',
  },
  {
    name: 'Progress',
    title: 'See what you’ve learned',
    text: 'Every kana, kanji and word is a tile. Its color changes as you learn it.',
    tiles: tiles('木:m 時:l 魚:n'),
    screen: progress,
    alt: 'The Progress screen: 237 of 7,961 learned, with 170 mastered and 67 learning. Below it, a card for each set, with a bar: hiragana is finished and gold, katakana 61 of 104, N5 kanji 24 of 80, N5 words 31 of 212, verb forms 3 of 16, N5 grammar 14 of 94, and N4 kanji 0 of 166.',
    slides: [
      { screen: wallKana, alt: 'The kana wall: 134 mastered and 31 learning. Hiragana is finished and gold. Under katakana, 61 of 104, each katakana from ア to ン is a tile. Most are mastered, and マ to ン are still learning.' },
      { screen: wallWords, alt: 'The N5 words wall, 31 of 212: 16 mastered and 15 learning. Each word is a tile, such as ありがとう and はい, which are mastered, レストラン, which is learning, and もっと, which isn’t started yet. Words with kanji show their reading above the kanji.' },
      { screen: wallVerbs, alt: 'The verb forms wall, 3 of 16: 〜ます is mastered, 〜ません and 〜ました are learning, and the other 13 forms aren’t started yet.' },
      { screen: wallGrammar, alt: 'The N5 grammar wall, 14 of 94: 7 patterns are mastered, such as 〜です and 〜は, and 7 are learning, such as 〜を and 〜に. The rest aren’t started yet.' },
    ],
  },
  {
    name: 'Kana',
    title: 'Read and write all 208 kana',
    text: 'Learn hiragana and katakana, and trace each one with your finger.',
    tiles: tiles('あ:m きゃ:l'),
    screen: trace,
    alt: 'Writing the kana きゃ with your finger: stroke 4 of 7.',
  },
]
