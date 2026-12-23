import { parseJapanese, type Part } from './furigana'
import grammar from './screens/grammar.webp'
import kanji from './screens/kanji.webp'
import learn from './screens/learn.webp'
import level from './screens/level.webp'
import progress from './screens/progress.webp'
import review from './screens/review.webp'
import ta from './screens/ta.webp'
import trace from './screens/trace.webp'
import wallGrammar from './screens/wall-grammar.webp'
import wallKana from './screens/wall-kana.webp'
import wallVerbs from './screens/wall-verbs.webp'
import wallWords from './screens/wall-words.webp'
import why from './screens/why.webp'
import words from './screens/words.webp'

/** The app's home screen, the Learn tab. It's beside the last form. */
export const LEARN = learn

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
    alt: 'The result of a level check: you know most N5 verb forms, and N5 is gold. Your lessons start with the other N5 verb forms, such as 〜ません and 〜たり.',
  },
  {
    name: 'Review and Practice',
    title: 'Review what you learned before you forget it',
    text: 'Review brings back what you’re most likely to forget, up to 10 at a time. In Practice, you choose what to work on.',
    tiles: tiles('一:l 二:l 三:l'),
    screen: review,
    alt: 'The Review tab: 10 kanji are ready for review, such as 人, 山 and 川. Below it, Practice, where you choose what to practice whenever you like. The tabs are Learn, Review and Progress.',
  },
  {
    name: 'Your answers',
    title: 'See why an answer isn’t right',
    text: 'Nobimichi shows your answer, the right one and why.',
    tiles: tiles('晴:l'),
    screen: why,
    alt: 'In 快晴, clear weather, 晴 is read せい. You typed かいはれ. Under it, a short text that helps you remember that 晴 can be read せい.',
  },
  {
    name: 'Kanji',
    title: 'Remember kanji with',
    together: 'your imagination',
    text: 'Every kanji from N5 to N1 has a short text for its meaning, and one for each reading.',
    tiles: tiles('時:m 晴:l'),
    screen: kanji,
    alt: 'The kanji 時, time or hour, made of 日, sun, and 寺, temple. Imagine a temple bell that rings as the sun moves: it tells the time. Below it, a short text for each reading, じ and とき.',
  },
  {
    name: 'Verb forms',
    title: 'Turn “eat” into “ate”, “can eat” and “let’s eat”',
    text: 'Learn 31 verb forms and practice them with 100 verbs.',
    tiles: tiles('〜ます:m 〜た:l'),
    screen: ta,
    alt: 'The た form, 〜た: did something. The example is 花を買った, I bought flowers. 食べる becomes 食べた and 会う becomes 会った, with more verbs under them.',
  },
  {
    name: 'Grammar',
    title: 'See how each pattern is used',
    text: 'Every grammar pattern comes with its meaning, how to build it and example sentences.',
    tiles: tiles('〜を:m 〜も:l'),
    screen: grammar,
    alt: 'The pattern 〜を. を shows what you do the action to: what you eat, read or watch. Under it, when to use it, with example sentences such as 魚を食べる, I eat fish.',
  },
  {
    name: 'Words',
    title: 'Read words with the kanji',
    together: 'you know',
    text: 'Every kanji comes with a word that uses it, and more words follow when you know their kanji.',
    tiles: tiles('一人[ひとり]:m 食[た]べる:l'),
    screen: words,
    alt: 'The word 一人, one person or being alone. Under it, how to use it, with sentences such as 彼女は一人で来た, she came alone. At the bottom, its 2 kanji, 一 and 人.',
  },
  {
    name: 'Progress',
    title: 'See what you’ve learned',
    text: 'Every kana, kanji and word is a tile. Its color changes as you learn it.',
    tiles: tiles('木:m 時:l 魚:n'),
    screen: progress,
    alt: 'The Progress screen: 237 of 7,976 learned, with 170 mastered and 67 learning. Below it, each area with a bar for each set: kana 165 of 208, with hiragana finished and gold and katakana 61 of 104, then kanji 24 of 2,013, with N5 24 of 80 and N4 0 of 166.',
    slides: [
      { screen: wallKana, alt: 'The kana wall: 134 mastered and 31 learning. Hiragana is finished and gold. Under katakana, 61 of 104, each katakana is a tile: ア to ホ are mastered, and マ to ヲ are still learning.' },
      { screen: wallWords, alt: 'The N5 words wall, 31 of 212: 16 mastered and 15 learning. Each word is a tile, such as ありがとう and はい, which are mastered, コーヒー, which is learning, and もっと, which isn’t started yet. Words with kanji show their reading above the kanji.' },
      { screen: wallVerbs, alt: 'The verb forms wall, N5 3 of 11: 〜ます is mastered, 〜ません and 〜ました are learning, and the other N5 forms aren’t started yet. Below it, N4, 0 of 20, and the verb exceptions, 0 of 5.' },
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
