import { parseJapanese, parseReason, plain, type Part, type ReasonPart } from './furigana'

/**
 * The Japanese of "Find your level". Furigana comes right after its kanji: 電[でん]車[しゃ].
 * "/" ends a phrase: a line may break there, and in step 2 each phrase is one piece to tap.
 */

export type Word = { word: Part[]; right: string; choices: string[]; meaning: string; why: ReasonPart[] }
export type Mistake = { pieces: Part[][]; mistake: number; fix: Part[]; meaning: string; why: ReasonPart[] }
export type Sentence = { phrases: Part[][]; meaning: string }

const phrases = (source: string) => source.split('/').map(parseJapanese)

const word = (source: string, right: string, wrong: string, meaning: string, why: string): Word => {
  const parts = parseJapanese(source)
  // The word they were asked about gets its reading in the reason too.
  const own = why.split(plain(parts)).join(source)
  return { word: parts, right, choices: [right, ...wrong.split('、')], meaning, why: parseReason(own) }
}
const mistake = (source: string, at: number, fix: string, meaning: string, why: string): Mistake => ({
  pieces: phrases(source),
  mistake: at,
  fix: parseJapanese(fix),
  meaning,
  why: parseReason(why),
})
const sentence = (source: string, meaning: string): Sentence => ({ phrases: phrases(source), meaning })

/** Step 1. Two words for each level, N5 first. */
export const WORDS: Word[][] = [
  [word('電[でん]車[しゃ]', 'でんしゃ', 'てんしゃ、でんじゃ、でんくるま', 'Train', '電 is でん, as in 電話 (でんわ). 車 is しゃ here. On its own it’s くるま.'),
    word('学[がっ]校[こう]', 'がっこう', 'がくこう、がっこ、がっきょう', 'School', '学 is がく and 校 is こう. Together, がく gets short: がっこう.')],
  [word('台[たい]風[ふう]', 'たいふう', 'だいふう、たいふ、だいかぜ', 'Typhoon', '台 is often だい, as in 台所 (だいどころ). In 台風, it’s たい.'),
    word('出[しゅっ]発[ぱつ]', 'しゅっぱつ', 'しゅつはつ、しゅっはつ、しゅっばつ', 'Departure', '出 is しゅつ and 発 is はつ. Together, the sounds change: しゅっぱつ.')],
  [word('過[か]去[こ]', 'かこ', 'かきょ、かっこ、かこう', 'The past', '去 is きょ in 去年 (きょねん). In 過去, it’s こ.'),
    word('平[びょう]等[どう]', 'びょうどう', 'へいとう、びょうとう、へいどう', 'Equality', '平 is へい in 平和 (へいわ). In 平等, it’s びょう.')],
  [word('雨[あま]戸[ど]', 'あまど', 'あめど、あまと、あめと', 'Storm shutter', '雨 is あめ on its own. At the start of some words, it’s あま.'),
    word('頭[ず]脳[のう]', 'ずのう', 'とうのう、ずの、あたまのう', 'Intelligence', '頭 is とう in 先頭 (せんとう). In 頭脳, it’s ず.')],
  [word('内[うち]訳[わけ]', 'うちわけ', 'ないやく、うちやく、ないわけ', 'The parts of a total', 'Both kanji use their Japanese readings here: うち and わけ.'),
    word('秩[ちつ]序[じょ]', 'ちつじょ', 'しつじょ、ちつじょう、ちじょ', 'Order, discipline', '秩 is ちつ. 序 is じょ, as in 順序 (じゅんじょ).')],
]

/** Step 2. One text for each level, each with one mistake. */
export const MISTAKES: Mistake[] = [
  mistake('きのう、/友[とも]達[だち]と/映[えい]画[が]を/見[み]ました。/とても/おもしろいでした。', 5, 'おもしろかったです。', 'Yesterday I watched a movie with a friend. It was very interesting.', 'For the past, い-\u2060adjectives change their own ending: おもしろい → おもしろかった.'),
  mistake('あしたは/日[にち]曜[よう]日[び]だから、/あの/店[みせ]は/人[ひと]が/多[おお]いだと思[おも]います。', 5, '多[おお]いと思[おも]います。', 'Tomorrow is Sunday, so I think that shop will have a lot of people.', 'Before と思[おも]います, don’t add だ to an い-\u2060adjective. Add だ to a noun: 日[にち]曜[よう]日[び]だと思[おも]います.'),
  mistake('このスープを/飲[の]んだたびに、/母[はは]の/台[だい]所[どころ]を/思[おも]い出[だ]します。', 1, '飲[の]むたびに、', 'Every time I drink this soup, I remember my mother’s kitchen.', 'たびに comes after the dictionary form, also when you talk about the past: 飲[の]むたびに.'),
  mistake('台[たい]風[ふう]が/近[ちか]づいたため、/花[はな]火[び]大[たい]会[かい]を/中[ちゅう]止[し]しざるを得[え]なかった。', 3, '中[ちゅう]止[し]せざるを得[え]なかった。', 'A typhoon was coming, so they had no choice but to cancel the fireworks festival.', 'Before ざるを得[え]ない, する becomes せ: 中[ちゅう]止[し]せざるを得[え]ない.'),
  mistake('睡[すい]眠[みん]が/健[けん]康[こう]に/欠[か]かせないことは、/今[いま]さら/言[い]ったまでもない。', 4, '言[い]うまでもない。', 'I don’t need to tell you that sleep is essential for good health.', 'までもない comes after the dictionary form: 言[い]うまでもない.'),
]

/** Step 3. The same thing, said the way each level would say it. */
export const SENTENCES: Sentence[] = [
  sentence('電[でん]車[しゃ]が/来[き]ません。/すこし/おそくなります。', 'The train isn’t coming. I’ll be a little late.'),
  sentence('電[でん]車[しゃ]が/止[と]まっているので、/会[かい]社[しゃ]に/少[すこ]し/遅[おく]れると/思[おも]います。', 'The train has stopped, so I think I’ll be a little late for work.'),
  sentence('大[おお]雪[ゆき]のせいで/電[でん]車[しゃ]が/動[うご]かず、/仕[し]事[ごと]の/時[じ]間[かん]に/間[ま]に合[あ]いそうも/ありません。', 'The trains aren’t moving because of heavy snow, and it doesn’t look like I’ll get to work on time.'),
  sentence('大[おお]雪[ゆき]で/電[でん]車[しゃ]の/復[ふっ]旧[きゅう]に/時[じ]間[かん]がかかる/以[い]上[じょう]、/本[ほん]日[じつ]は/遅[おく]れて/出[しゅっ]社[しゃ]せざるを/得[え]ません。', 'After the heavy snow, it will take time to get the trains running again, so I have no choice but to come in late today.'),
  sentence('記[き]録[ろく]的[てき]な/豪[ごう]雪[せつ]で/運[うん]転[てん]再[さい]開[かい]の/目[め]処[ど]が/立[た]たず、/本[ほん]日[じつ]は/遅[ち]刻[こく]を/余[よ]儀[ぎ]なく/されております。', 'With record snow and no sign of when trains will run again, I’m forced to be late today.'),
]

/** 4 kanji from each level in the app, chosen by the Language Expert, and how many more there are. */
export const START_KANJI = [
  { level: 'N5', kanji: ['一', '二', '三', '四'], more: 76 },
  { level: 'N4', kanji: ['力', '正', '思', '送'], more: 162 },
  { level: 'N3', kanji: ['加', '信', '助', '流'], more: 363 },
  { level: 'N2', kanji: ['各', '圧', '刊', '液'], more: 359 },
  { level: 'N1', kanji: ['伴', '抑', '拠', '挑'], more: 1033 },
] as const
