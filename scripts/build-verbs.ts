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

const words: { id: string; word: string; reading: string; meaning: string }[] = JSON.parse(
  readFileSync('src/content/data/words.json', 'utf8'),
)
const out = PRACTICE.map(([w, group]) => {
  const e = words.find((x) => x.word === w)
  if (!e) throw new Error(`No word entry for the verb ${w}`)
  return { id: e.id, word: w, reading: e.reading, meaning: e.meaning.split(';')[0].trim(), group }
})
writeFileSync('src/content/data/verbs.json', '[\n' + out.map((v) => JSON.stringify(v)).join(',\n') + '\n]\n')
console.log(`verbs: ${out.length}`)
