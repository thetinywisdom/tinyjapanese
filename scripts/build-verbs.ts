/**
 * Writes src/content/data/verbs.json: the verbs that verb forms are practised on, with their
 * reading and first meaning from the app's JMdict word list.
 * Run: npx tsx scripts/build-verbs.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

type Group = 'ru' | 'u' | 'irregular'

/**
 * Common N5 verbs, each with all sixteen forms in everyday use. Grouped by hand from JMdict's tags
 * (v1 = ru, v5 = u, vs-i and vk = irregular): 帰る, 入る, 走る, 切る look like ru-verbs but are u-verbs.
 */
const PRACTICE: [string, Group][] = [
  ['食べる', 'ru'],
  ['見る', 'ru'],
  ['起きる', 'ru'],
  ['寝る', 'ru'],
  ['教える', 'ru'],
  ['開ける', 'ru'],
  ['借りる', 'ru'],
  ['着る', 'ru'],
  ['出る', 'ru'],
  ['降りる', 'ru'],
  ['書く', 'u'],
  ['聞く', 'u'],
  ['歩く', 'u'],
  ['行く', 'u'],
  ['泳ぐ', 'u'],
  ['話す', 'u'],
  ['貸す', 'u'],
  ['待つ', 'u'],
  ['立つ', 'u'],
  ['遊ぶ', 'u'],
  ['呼ぶ', 'u'],
  ['飛ぶ', 'u'],
  ['読む', 'u'],
  ['飲む', 'u'],
  ['休む', 'u'],
  ['会う', 'u'],
  ['買う', 'u'],
  ['歌う', 'u'],
  ['使う', 'u'],
  ['洗う', 'u'],
  ['帰る', 'u'],
  ['作る', 'u'],
  ['取る', 'u'],
  ['乗る', 'u'],
  ['売る', 'u'],
  ['切る', 'u'],
  ['入る', 'u'],
  ['走る', 'u'],
  ['する', 'irregular'],
  ['来る', 'irregular'],
]

/**
 * Higher-level verbs, mixed into practice once the learner reaches their level (the hardest of the word's JLPT level
 * and its kanji's course levels). Everyday actions, so all sixteen forms make sense. Groups from JMdict's tags:
 * 断る, 頼る, 語る, 配る, 掘る, 操る, 遮る end in る but are u-verbs.
 */
const HIGHER: [string, Group][] = [
  // N3
  ['信じる', 'ru'], ['助ける', 'ru'], ['進める', 'ru'], ['閉じる', 'ru'], ['終える', 'ru'], ['分ける', 'ru'], ['辞める', 'ru'],
  ['動かす', 'u'], ['落とす', 'u'], ['断る', 'u'], ['守る', 'u'], ['追う', 'u'], ['頼る', 'u'], ['試す', 'u'],
  ['許す', 'u'], ['戻す', 'u'], ['語る', 'u'], ['過ごす', 'u'], ['抜く', 'u'], ['割る', 'u'],
  // N2
  ['預ける', 'ru'], ['詰める', 'ru'], ['改める', 'ru'], ['重ねる', 'ru'], ['混ぜる', 'ru'], ['曲げる', 'ru'], ['広げる', 'ru'],
  ['祝う', 'u'], ['味わう', 'u'], ['贈る', 'u'], ['配る', 'u'], ['掘る', 'u'], ['囲む', 'u'], ['編む', 'u'],
  ['畳む', 'u'], ['担ぐ', 'u'], ['冷やす', 'u'], ['干す', 'u'], ['巻く', 'u'], ['積む', 'u'],
  // N1
  ['鍛える', 'ru'], ['試みる', 'ru'], ['整える', 'ru'], ['演じる', 'ru'], ['炒める', 'ru'], ['控える', 'ru'], ['率いる', 'ru'],
  ['築く', 'u'], ['導く', 'u'], ['営む', 'u'], ['挑む', 'u'], ['操る', 'u'], ['保つ', 'u'], ['費やす', 'u'],
  ['励ます', 'u'], ['果たす', 'u'], ['養う', 'u'], ['研ぐ', 'u'], ['漕ぐ', 'u'], ['遮る', 'u'],
]

/** A clearer first sense where JMdict's would mislead under the verb. */
const MEANING: Record<string, string> = {
  閉じる: 'to close (a book, your eyes)',
  干す: 'to hang out to dry',
  割る: 'to break (into pieces)',
  助ける: 'to help (someone)',
  許す: 'to forgive, to allow',
  改める: 'to revise',
  操る: 'to handle (skillfully)',
  炒める: 'to stir-fry',
  養う: 'to provide for (a family)',
  詰める: 'to pack (into)',
  保つ: 'to keep (up)',
  動かす: 'to move (something)',
  終える: 'to finish (something)',
  進める: 'to go ahead with (a plan, work)',
  語る: 'to tell (a story, an experience)',
  挑む: 'to take on (a challenge)',
  守る: 'to protect, to keep (a promise)',
  辞める: 'to quit (a job, school)',
  重ねる: 'to put one on top of another',
  積む: 'to load, to pile up',
  味わう: 'to savor',
  担ぐ: 'to carry on your shoulder',
  巻く: 'to wrap (around)',
  冷やす: 'to chill (something)',
  率いる: 'to lead (a team)',
  導く: 'to guide (to)',
  築く: 'to build up (a relationship, a career)',
  費やす: 'to spend (time, money, effort)',
  試みる: 'to attempt',
  漕ぐ: 'to row, to pedal',
}

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
const words: { id: string; word: string; reading: string; meaning: string; level: string; kanji: string[] }[] = JSON.parse(
  readFileSync('src/content/data/words.json', 'utf8'),
)
const kanjiLevel = new Map<string, string>()
for (const l of LEVELS) {
  const c: { kanji: { char: string; level: string }[] } = JSON.parse(readFileSync(`src/content/data/course-${l.toLowerCase()}.json`, 'utf8'))
  for (const k of c.kanji) kanjiLevel.set(k.char, k.level)
}
const hardest = (ls: string[]) => LEVELS[Math.max(...ls.map((l) => LEVELS.indexOf(l)))]

const entry = (w: string) => {
  const e = words.find((x) => x.word === w)
  if (!e) throw new Error(`No word entry for the verb ${w}`)
  return e
}
const out = [
  ...PRACTICE.map(([w, group]) => {
    const e = entry(w)
    return { id: e.id, word: w, reading: e.reading, meaning: e.meaning.split(';')[0].trim(), group, level: 'N5' }
  }),
  ...HIGHER.map(([w, group]) => {
    const e = entry(w)
    const level = hardest([e.level, ...e.kanji.map((k) => kanjiLevel.get(k) ?? 'N1')])
    if (LEVELS.indexOf(level) < 2) throw new Error(`${w} is ${level}, not N3 or above`)
    return { id: e.id, word: w, reading: e.reading, meaning: MEANING[w] ?? e.meaning.split(';')[0].trim(), group, level }
  }),
]
writeFileSync('src/content/data/verbs.json', '[\n' + out.map((v) => JSON.stringify(v)).join(',\n') + '\n]\n')
console.log(`verbs: ${out.length}`)
