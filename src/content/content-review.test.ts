/**
 * Guards for the content review of 2026-12-08: each line here is a mistake that was found and fixed,
 * so it can't come back when the data is rebuilt.
 */
import type { Course, Furigana } from './types'
import type { GrammarPattern } from './grammar'
import n5 from './data/course-n5.json'
import n4 from './data/course-n4.json'
import n3 from './data/course-n3.json'
import n2 from './data/course-n2.json'
import n1 from './data/course-n1.json'
import grammarJson from './data/grammar.json'
import meaningShares from './data/meaning-shares.json'
import { meaningQuestion } from '@/learn/questions'
import { seeded } from '@/learn/random'

const courses = [n5, n4, n3, n2, n1] as unknown as Course[]
const grammar = grammarJson as unknown as GrammarPattern[]
const KANJI = /[㐀-鿿々]/u
const show = (f: Furigana) => f.map(([t, r]) => (r ? `${t}[${r}]` : t)).join('')

function* allFurigana(): Generator<[string, Furigana]> {
  for (const c of courses) {
    for (const k of c.kanji) for (const r of k.readings) if (r.example?.furigana) yield [`${k.char} card`, r.example.furigana]
    for (const w of c.words) if (w.furigana) yield [w.word, w.furigana]
    for (const list of Object.values(c.examples)) for (const e of list) yield [e.ja, e.furigana ?? []]
  }
  for (const p of grammar) for (const e of p.examples) yield [e.ja, e.furigana]
}

/** Words read as a whole (jukujikun and other special readings), so one reading spans their kanji. */
const WHOLE = new Set([
  ...'大人 今日 今年 一人 二人 一日 二十日 二十歳 部屋 上手 下手 明日 今朝 八百屋 美味 一昨日 一昨年 昨日 果物 昨夜 土産 息子 手伝 景色 風邪 二日 日本 時計 煙草 田舎'.split(' '),
  // N2 and N1 (JmdictFurigana reads these as a whole too).
  ...'予言 祖父 可哀相 真面目 呆気 気障 伯父 伯母 蕎麦 洒落 図々 区々 何処 何故 何時 其処 剃刀 叔母 可哀想 可愛 吃逆 名残 吹雪 団扇 外方 大凡 天皇 女子 如何 容易 尻尾 強請 彼処 彼方此方 従姉妹 微笑 心地 悪戯 掏摸 揶揄 日向 明々後日 明後日 明白 木綿 梯子 此処 流石 流行 浴衣 清々 為替 玄人 生真面目 発条 白髪 相応 相撲 真似 砂利 祖母 神戸 算盤 素人 自惚 芝生 草履 草臥 行方 裸足 襁褓 貴方 足袋 躊躇 長閑 雪崩 面皰 薔薇 甲斐 玩具 目論'.split(' '),
])

test('every kanji part has a name (a blank label taught nothing)', () => {
  for (const c of courses) for (const k of c.kanji) for (const p of k.parts ?? []) expect(p.name, `${k.char}: part ${p.char}`).toBeTruthy()
})

test('kanji sentences show the kanji in its own meaning, not only in a place name or a borrowed spelling', () => {
  const examples = (ch: string) => courses.flatMap((c) => c.examples[ch] ?? [])
  // 札幌 and 阿蘇 are names; 寿司, 風邪, 素敵, 怪我, 沢山 and 結構 borrow the kanji for their sound.
  const avoid: Record<string, string[]> = {
    札: ['札幌'], 司: ['寿司'], 邪: ['風邪'], 摩: ['摩周'], 蘇: ['阿蘇'], 沢: ['金沢', '沢山'], 弁: ['内弁慶'], 敵: ['素敵'], 我: ['怪我'], 結: ['結構'],
  }
  for (const [ch, words] of Object.entries(avoid)) {
    expect(examples(ch).length, ch).toBeGreaterThan(0)
    for (const e of examples(ch)) for (const w of words) expect(e.ja, ch).not.toContain(w)
  }
})

test('kanji parts are named for the shape a learner sees', () => {
  const card = (c: string) => courses.flatMap((x) => x.kanji).find((k) => k.char === c)!
  // The radical list folds 己, 已 and 巳 into one; "already" was the wrong name for all of them here.
  for (const c of courses) for (const k of c.kanji) expect(k.parts?.map((p) => p.char) ?? [], k.char).not.toContain('已')
  for (const ch of ['己', '起', '記', '改', '紀', '巻']) expect(card(ch).parts, ch).toContainEqual({ char: '己', name: 'self' })
  for (const ch of ['港', '選']) expect(card(ch).parts, ch).toContainEqual({ char: '巳', name: 'snake' })
  for (const ch of ['包', '飽']) expect(card(ch).parts, ch).toContainEqual({ char: '己', name: 'self' })
  for (const ch of ['斉', '剤', '斎', '済']) expect(card(ch).parts, ch).toContainEqual({ char: '斉', name: 'equal' })
  // 录 is drawn 彑 over 氺 here, not 隶; 歴 and 暦 hold 厂 and two 禾, not 麻 or 广.
  for (const ch of ['緑', '録', '禄']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain('隶')
  for (const ch of ['歴', '暦']) for (const no of ['麻', '广']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain(no)
  // Shapes the decomposition data lists but a learner can't find in the kanji.
  const notThere: Record<string, string> = { 衆: '糸', 勧: '矢', 歓: '矢', 盾: '斤', 循: '斤', 各: '攵', 励: '斤', 垢: '斤', 条: '攵' }
  for (const ch of [...'振唇娠辱賑']) notThere[ch] = '衣'
  for (const ch of [...'既慨概']) notThere[ch] = '牙'
  // 龶, 丰, 夹 and 未 tops have no dot, so no 亠 (lid).
  for (const ch of [...'麦清毒績挟替喫籍債漬請錆狭峡潜契潔素俵爽青晴静情精積責表来妹味未昧魅夫賛難']) notThere[ch] = '亠'
  // 奏's lower half is 夭, not 禾; 毎's top is ノ and 一, not 人; 余's lower part is drawn like 木.
  Object.assign(notThere, { 奏: '禾', 悔: '人' })
  // 𠂉 is ノ and 一; the 人 KRADFILE adds isn't there to find.
  for (const ch of [...'塩復乾祭傷腹']) notThere[ch] = '人'
  // 失 and 雚 hold no 矢; 褱 and 幸 have no dotted lid; 粛 shows only its ヨ; 縄 has no 勹, 裁 no 厶.
  // 跡 and 繊 hold 亦 and 韱, not 赤; 敬 and 散 show 攵 only; 貫's top is 毌.
  Object.assign(notThere, { 跡: '赤', 繊: '赤', 驚: '夂', 撒: '夂', 警: '夂', 貫: '母' })
  Object.assign(notThere, { 鉄: '矢', 観: '矢', 権: '矢', 懐: '亠', 壊: '亠', 縄: '勹', 裁: '厶' })
  // 毎, 毒 and 貫 hold 毋 (one stroke through), not 母; 幸 is 土 over 丷 and 干, not 辛; 壬 is ノ over 士, not 王.
  for (const ch of [...'毎海慣毒梅侮敏悔繁']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain('母')
  for (const ch of [...'執幸報']) for (const no of ['辛', '立', '亠']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain(no)
  for (const ch of [...'妊任廷庭賃']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain('王')
  // 叱 holds 七; 益 has no 小; 彦 has 厂, not a hook; 并 opens with 丷; 從 has two 人; 予 is not 子 or 矛.
  // Japanese 包 is 勹 over 己; 兑 and 𠂉 hold no 人; 襖 uses 奥, 饂 keeps 囚 over 皿, and 𠂢 (派, 脈) is not 斤.
  for (const ch of [...'包泡胞飽砲皰抱']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain('巳')
  // 咸, 后, 开, 井 and 耒 have no hooked vertical.
  for (const ch of [...'減垢研耕']) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain('亅')
  // 念 has no straight vertical; the 壴 top is 士; 翟 is 羽 over 隹.
  Object.assign(notThere, { 念: '｜', 捻: '｜', 樹: '土', 膨: '土' })
  for (const ch of [...'曜濯躍']) expect(card(ch).parts, ch).toContainEqual({ char: '羽', name: 'feather' })
  // 尊 holds 酉; 参 has 大 in the middle; the left of 切 is 七; 冬 and 処 hold 夂 only; 数 has no 夂.
  Object.assign(notThere, { 嗅: '犬', 揄: '刂' }) // the font draws 嗅 like 臭, with 大, and 揄 with 巜, not 刂
  Object.assign(notThere, { 噂: '西', 切: '匕', 冬: '攵', 処: '攵', 数: '夂' })
  for (const ch of ['参', '惨', '滲']) expect(card(ch).parts, ch).toContainEqual({ char: '大', name: 'big' })
  Object.assign(notThere, { 鋭: '人', 臨: '人', 襖: '釆', 饂: '日', 派: '斤', 脈: '斤' })
  Object.assign(notThere, { 叱: '匕', 溢: '小', 諺: '亅', 塀: 'ハ', 聳: '丷', 序: '子', 野: '矛' })
  for (const [ch, no] of [['執', '亠'], ['執', '立'], ['繍', '水'], ['繍', '隶'], ['轢', '冫']]) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain(no)
  // ユ in 夬, 侯 and 為 is the katakana shape, not the snout radical 彐.
  for (const c of courses) for (const k of c.kanji) for (const p of k.parts ?? []) if (p.char === 'ユ') expect(p.name, k.char).toBe('katakana yu')
  for (const ch of ['徐', '斜']) {
    expect(card(ch).parts?.map((p) => p.char), ch).not.toContain('禾')
    expect(card(ch).parts?.map((p) => p.char), ch).toContain('木')
  }
  for (const [ch, no] of Object.entries(notThere)) expect(card(ch).parts?.map((p) => p.char), ch).not.toContain(no)
})

test('a kanji card covers a word only in the reading the card teaches', () => {
  for (const c of [n2, n1] as unknown as Course[]) {
    for (const [id, ch] of Object.entries(c.covered)) {
      const w = c.coveredWords[id]
      const k = c.kanji.find((x) => x.char === ch)!
      const taught = k.readings.some((r) => (r.example?.word === w.word && r.example.reading === w.reading) || (w.word === ch && r.kana.replace(/[.-]/g, '') === w.reading))
      expect(taught, `${w.word} ${w.reading} on ${ch}`).toBe(true)
    }
  }
})

test('covered words show the same split as everywhere else', () => {
  const covered = Object.fromEntries(Object.values((n1 as unknown as Course).coveredWords).map((w) => [w.word, w.furigana]))
  expect(show(covered['椅子']!)).toBe('椅[い]子[す]')
  expect(show(covered['小遣い']!)).toBe('小[こ]遣[づか]い')
  expect(show(covered['一生懸命']!)).toBe('一[いっ]生[しょう]懸[けん]命[めい]')
  const word = (w: string) => (n1 as unknown as Course).words.find((x) => x.word === w)!
  expect(show(word('草履').furigana!)).toBe('草履[ぞうり]')
  expect(show(word('清々しい').furigana!)).toBe('清[すが]々[すが]しい')
  expect(word('玩具').reading).toBe('おもちゃ')
  // 呆気 is ateji: one ruby, in words and in sentences.
  expect((n1 as unknown as Course).examples['呆'].map((e) => show(e.furigana!)).join('')).toContain('呆気[あっけ]')
  // A reading question's gloss points to one reading: "etc." is など, not とう.
  expect(word('等').meaning).not.toContain('etc')
  // Reading questions point to one reading: こんぽん, not ねもと; しりぞく, not ひく; よう, not かなめ.
  expect(word('根本').meaning).not.toContain('root')
  expect(word('退く').meaning).not.toContain('move back')
  expect(word('要').meaning).not.toContain('essential')
  // 灯 alone is also あかり, so its card doesn't ask for ひ on the lone kanji.
  const lamp = (n2 as unknown as Course).kanji.find((k) => k.char === '灯')!
  expect(lamp.readings.map((r) => r.kana)).not.toContain('ひ')
  // 張's sentences show 張 in its own meaning, not only in the ateji 頑張る.
  expect((n1 as unknown as Course).examples['張'].map((e) => e.ja)).not.toContain('頑張れよ。')
  // 屈 and 派 show the kanji in its own meaning, not only inside 退屈 or 立派.
  expect((n1 as unknown as Course).examples['屈'].map((e) => e.ja)).toEqual(['彼は圧力に屈した。'])
  expect((n1 as unknown as Course).examples['派'].map((e) => e.ja)).not.toContain('立派ですね。')
  // Round 8: each card shows its kanji in the card's own meaning.
  const n2c = n2 as unknown as Course, n1c = n1 as unknown as Course
  expect(n2c.examples['区'].map((e) => e.ja)).toContain('この地区には書店が少ない。')
  expect(n2c.examples['片'].map((e) => e.ja)).toContain('往復ですか、片道ですか。')
  expect(n2c.examples['乾'].map((e) => e.ja)).toContain('乾いたタオルを持ってきて。')
  expect(n1c.examples['遜'].map((e) => e.ja)).toContain('彼の謙遜さは賞賛に値する。')
  expect(n1c.examples['懐'].map((e) => e.ja)).toContain('彼は懐が暖かいらしい。')
  expect(n2c.examples['令'].map((e) => e.ja)).toContain('私の命令は絶対だ。')
  // Round 10: sentences that show the card's own meaning, not only one fixed word.
  for (const [ch, ja] of [['恵', '私は健康に恵まれている。'], ['慢', '彼は弟が自慢だった。'], ['抵', '無駄な抵抗はやめなさい。'], ['興', '私は歴史に興味がある。'], ['織', '私の祖母ははたを織るのが好きだ。'], ['邪', '殺人は邪悪な犯罪である。'], ['渋', '彼は妻の無駄遣いに渋い顔をする。'], ['節', '春は楽しい季節だ。']])
    expect(n1c.examples[ch].map((e) => e.ja), ch).toContain(ja)
  // Round 11.
  for (const [ch, ja] of [['牧', '牛が牧場で草を食べている。'], ['染', '彼女は白いスカートを赤く染めた。'], ['遇', '彼はもっとよい待遇を受ける権利がある。'], ['挨', '彼は笑顔で私に挨拶した。'], ['繁', '昔、この港は繁栄していた。']])
    expect(n1c.examples[ch].map((e) => e.ja), ch).toContain(ja)
  expect(n1c.examples['勘'].map((e) => e.ja)).not.toContain('お勘定です。')
  // 好況 and 一別 dropped glosses that matched a different word's noun.
  expect(n1c.words.find((w) => w.id === '1277620')!.meaning).not.toContain('prosperity')
  expect(n1c.words.find((w) => w.id === '1166400')!.meaning).not.toContain('separation')
  // 玉 (ぎょく) shares "jewel" with 珠 and 璧.
  const gyoku = (n1 as unknown as Course).words.find((w) => w.id === '1921990')!
  expect(gyoku.meaning).toContain('jewel')
})

test('words sit in the course of their level, not taught twice', () => {
  // 真ん中 moved to N4 in round 5; the N4 course is hand-edited, so it is added there by hand.
  expect((n4 as unknown as Course).words.map((w) => w.id)).toContain('1604350')
  // Words move to the course of their Waller level, after their kanji (ids unchanged).
  const ids = (c: unknown) => (c as Course).words.map((w) => w.id)
  const moves: [unknown, string[]][] = [
    [n4, ['1586265', '1449530', '1342540']],
    [n3, ['1308080', '1597120', '1598750', '1304200', '1305380', '1378440', '1296290', '1505080']],
    [n2, ['1577650', '1329770', '1588590', '1589970', '1592290', '1595070', '1598540', '1169120', '1497430', '1588140', '1589080', '1597790', '1600460', '1600910', '1601520', '1606880']],
  ]
  for (const [c, list] of moves) for (const id of list) expect(courses.filter((x) => ids(x).includes(id)), id).toEqual([c])
  // 管 くだ (N3 word, N2 kanji) is the first N2 word, so it comes straight after the 管 card; かん is also accepted.
  expect((n2 as unknown as Course).words[0]).toMatchObject({ id: '1577650', word: '管', reading: 'くだ', level: 'N3' })
  const taught = (c: unknown, w: string) => (c as Course).words.some((x) => x.word === w)
  for (const w of ['零れる', '対立する']) expect(taught(n2, w), w).toBe(true)
  for (const w of ['零れる', '対立する', '上下']) expect(taught(n2, w), w).toBe(true)
  for (const w of ['零れる', '対立する', '真ん中', '上下']) expect(taught(n1, w), w).toBe(false)
  // A card whose meaning is the word's covers it: 的 てき, 嬢 じょう and 棟 とう are learned on their cards.
  for (const w of ['的', '嬢', '棟']) expect(Object.values((n1 as unknown as Course).coveredWords).some((x) => x.word === w), w).toBe(true)
})

test('meanings use one ellipsis style: …, not three dots', () => {
  for (const c of courses)
    for (const m of [...c.kanji.map((k) => k.meaning), ...c.words.map((w) => w.meaning), ...Object.values(c.coveredWords ?? {}).map((w) => w.meaning)]) expect(m).not.toContain('...')
  for (const g of grammar) expect(g.meaning, g.id).not.toContain('...')
})

test('N2 and N1 meanings are in English only', () => {
  const JAPANESE = /[ぁ-ヿ㐀-鿿]/u
  for (const c of [n2, n1] as unknown as Course[]) {
    for (const k of c.kanji) expect(k.meaning, k.char).not.toMatch(JAPANESE)
    for (const w of [...c.words, ...Object.values(c.coveredWords)]) expect(w.meaning, w.word).not.toMatch(JAPANESE)
  }
})

test('noun meanings read as nouns and verb meanings as verbs (N2 and N1), with no "(ness)" endings anywhere', () => {
  const items = (m: string) => m.split(/[;,](?![^(]*\))/).map((x) => x.trim())
  // 寝坊 is the habit and the act at once; "to some extent" is no verb.
  const BOTH = new Set(['寝坊', '幾分'])
  for (const c of [n2, n1] as unknown as Course[])
    for (const w of c.words) {
      if (w.word.endsWith('する')) for (const x of items(w.meaning)) expect(x, w.word).toMatch(/\bto\b/)
      // A word ending in う-row kana or い is a verb or an い-adjective, so only the rest are checked as nouns.
      else if (!/[うくぐすつぬぶむるい]$/u.test(w.word) && !BOTH.has(w.word))
        for (const x of items(w.meaning)) expect(x, w.word).not.toMatch(/^\(?to\b/)
    }
  // "stubborn(ness)" asks the learner to read two words in one; "word(s)" is a plain plural.
  for (const c of courses)
    for (const w of [...c.words, ...Object.values(c.coveredWords ?? {})]) expect(w.meaning, w.word).not.toMatch(/[a-z]\([a-z]{2,}\)/)
})

test('hidden shared items sit on a meaning the app shows', () => {
  const shown = new Set([
    ...courses.flatMap((c) => [...c.kanji.map((k) => k.meaning), ...c.words.map((w) => w.meaning)]),
    ...grammar.map((g) => g.meaning),
  ])
  for (const [m, hidden] of Object.entries(meaningShares as Record<string, string[]>)) {
    expect(shown.has(m), m).toBe(true)
    expect(hidden.length, m).toBeGreaterThan(0)
  }
})

test('meanings stay at 3 or fewer', () => {
  const count = (m: string, sep: RegExp) => m.replace(/\([^)]*\)/g, '').split(sep).filter((x) => x.trim()).length
  for (const c of courses) {
    for (const k of c.kanji) expect(count(k.meaning, /;/), k.char).toBeLessThanOrEqual(3)
    for (const w of [...c.words, ...Object.values(c.coveredWords)]) expect(count(w.meaning, /;/), w.word).toBeLessThanOrEqual(3)
  }
  for (const g of grammar) expect(count(g.meaning, /[;,]/), g.id).toBeLessThanOrEqual(3)
})

test('kanji and word meanings that mean the same never show up together as two right answers', () => {
  const upper = [n2, n1] as unknown as Course[]
  const all = [...upper, ...(courses as unknown as Course[])]
  const kanjiMeaning = (ch: string) => {
    const k = all.flatMap((c) => c.kanji).find((x) => x.char === ch)
    expect(k, ch).toBeDefined()
    return k!.meaning
  }
  const wordMeaning = (w: string) => {
    const x = all.flatMap((c) => [...c.words, ...Object.values(c.coveredWords ?? {})]).find((y) => y.word === w)
    expect(x, w).toBeDefined()
    return x!.meaning
  }
  const pairs = [
    [kanjiMeaning('裾'), kanjiMeaning('麓')],
    [kanjiMeaning('飩'), kanjiMeaning('饂')],
    [kanjiMeaning('斑'), wordMeaning('斑')],
    [wordMeaning('言い訳する'), wordMeaning('弁解する')],
    [wordMeaning('例え'), wordMeaning('例えば')],
    [wordMeaning('少数'), wordMeaning('小数')],
    [wordMeaning('自衛する'), wordMeaning('防衛する')],
    [wordMeaning('情勢'), wordMeaning('状態')],
    [wordMeaning('不景気'), wordMeaning('不況')],
    [kanjiMeaning('扱'), wordMeaning('扱い')],
    [kanjiMeaning('捜'), wordMeaning('探る')],
    [kanjiMeaning('憎'), wordMeaning('憎い')],
    [kanjiMeaning('了'), wordMeaning('仕上がる')],
    [wordMeaning('以後'), wordMeaning('以降')],
    [wordMeaning('涼む'), wordMeaning('冷める')],
    [wordMeaning('手洗い'), wordMeaning('便所')],
    [kanjiMeaning('属'), wordMeaning('属する')],
    [kanjiMeaning('罰'), wordMeaning('罰する')],
    [kanjiMeaning('繁'), wordMeaning('繁栄する')],
    [wordMeaning('可愛い'), wordMeaning('可愛らしい')],
    [kanjiMeaning('飩'), kanjiMeaning('饂')],
    [kanjiMeaning('掬'), kanjiMeaning('汲')],
    [kanjiMeaning('礎'), kanjiMeaning('基')],
    [kanjiMeaning('衛'), kanjiMeaning('護')],
    [kanjiMeaning('驚'), kanjiMeaning('呆')],
    [kanjiMeaning('椀'), kanjiMeaning('鉢')],
    [kanjiMeaning('傷'), wordMeaning('負傷する')],
    [kanjiMeaning('慨'), wordMeaning('憤慨する')],
    [kanjiMeaning('憤'), wordMeaning('憤慨する')],
    [kanjiMeaning('慨'), kanjiMeaning('憤')],
    [kanjiMeaning('勧'), wordMeaning('勧め')],
    [kanjiMeaning('薦'), wordMeaning('勧め')],
    [kanjiMeaning('剰'), kanjiMeaning('冗')],
    [kanjiMeaning('著'), kanjiMeaning('筆')],
    [kanjiMeaning('浴'), kanjiMeaning('湯')],
    [kanjiMeaning('量'), kanjiMeaning('額')],
    [kanjiMeaning('衣'), kanjiMeaning('装')],
    [kanjiMeaning('装'), wordMeaning('着せる')],
    [kanjiMeaning('恋'), wordMeaning('恋しい')],
    [wordMeaning('夕日'), wordMeaning('日の入り')],
    [wordMeaning('初旬'), wordMeaning('上旬')],
    [wordMeaning('繋がる'), wordMeaning('繋がり')],
    [kanjiMeaning('統'), wordMeaning('統一する')],
    [kanjiMeaning('馴'), wordMeaning('慣れ')],
    [wordMeaning('出迎える'), wordMeaning('出迎え')],
    [wordMeaning('出来上がり'), wordMeaning('出来上がる')],
    [wordMeaning('出来上がり'), wordMeaning('仕上がる')],
    [kanjiMeaning('拝'), wordMeaning('拝見する')],
    [wordMeaning('行列する'), wordMeaning('並べる')],
    [wordMeaning('行列する'), kanjiMeaning('並')],
    [wordMeaning('月給'), wordMeaning('給与')],
    [wordMeaning('寄せる'), wordMeaning('近寄る')],
    [wordMeaning('寄せる'), wordMeaning('接近する')],
    [wordMeaning('集会'), wordMeaning('集合する')],
    // Round 7, N2.
    [wordMeaning('上下'), wordMeaning('上下する')],
    [wordMeaning('加速する'), wordMeaning('加速度')],
    [wordMeaning('追加する'), wordMeaning('増やす')],
    [wordMeaning('写る'), wordMeaning('映る')],
    [wordMeaning('真っ青'), wordMeaning('青白い')],
    [wordMeaning('努める'), wordMeaning('苦心する')],
    [wordMeaning('上下する'), wordMeaning('増減する')],
    // Round 7, N1 words.
    [wordMeaning('入浴する'), wordMeaning('お風呂')],
    [wordMeaning('歩む'), wordMeaning('徒歩')],
    [wordMeaning('組み合わせ'), wordMeaning('組み合わせる')],
    [wordMeaning('構える'), wordMeaning('構え')],
    [wordMeaning('借り'), wordMeaning('拝借する')],
    [wordMeaning('勧め'), wordMeaning('勧告する')],
    [wordMeaning('同情する'), wordMeaning('情け')],
    [wordMeaning('同盟する'), kanjiMeaning('盟')],
    [wordMeaning('概説する'), wordMeaning('概略')],
    [wordMeaning('調和する'), kanjiMeaning('和')],
    [wordMeaning('思考する'), kanjiMeaning('慮')],
    [wordMeaning('意図する'), wordMeaning('意向')],
    [wordMeaning('耕作する'), wordMeaning('農耕')],
    [wordMeaning('圧迫する'), wordMeaning('圧力')],
    [wordMeaning('優越する'), wordMeaning('優位')],
    [wordMeaning('説く'), kanjiMeaning('釈')],
    [wordMeaning('同感'), wordMeaning('同意する')],
    [wordMeaning('共感する'), wordMeaning('同感')],
    [wordMeaning('勘違いする'), wordMeaning('行き違い')],
    [wordMeaning('脅かす'), wordMeaning('驚かす')],
    // Round 12.
    [wordMeaning('同情する'), wordMeaning('人情')],
    [wordMeaning('張り切る'), wordMeaning('熱意')],
    [wordMeaning('成果'), wordMeaning('達成する')],
    [wordMeaning('鬱陶しい'), wordMeaning('悩ましい')],
    // Round 11.
    [wordMeaning('人情'), wordMeaning('共感する')],
    [wordMeaning('危ぶむ'), wordMeaning('案じる')],
    [wordMeaning('反乱する'), wordMeaning('暴動')],
    [wordMeaning('討論する'), wordMeaning('討議する')],
    [wordMeaning('生まれつき'), wordMeaning('先天的')],
    [wordMeaning('意気込む'), wordMeaning('熱意')],
    [wordMeaning('張り切る'), wordMeaning('意気込む')],
    [wordMeaning('窮乏する'), wordMeaning('貧困')],
    [wordMeaning('合併する'), wordMeaning('統合する')],
    [wordMeaning('連盟'), wordMeaning('同盟する')],
    [wordMeaning('辛抱する'), wordMeaning('根気')],
    [wordMeaning('途絶える'), wordMeaning('打ち切る')],
    [wordMeaning('絶える'), wordMeaning('途絶える')],
    [wordMeaning('助け'), wordMeaning('救済する')],
    [wordMeaning('仕掛け'), wordMeaning('仕組み')],
    [wordMeaning('元首'), wordMeaning('君主')],
    [wordMeaning('成果'), wordMeaning('業績')],
    // Round 10.
    [kanjiMeaning('尽'), wordMeaning('無くなる')],
    [kanjiMeaning('戯'), kanjiMeaning('弄')],
    [wordMeaning('悩ましい'), kanjiMeaning('煩')],
    [wordMeaning('親しむ'), kanjiMeaning('馴')],
    [wordMeaning('憤慨する'), wordMeaning('恨み')],
    [wordMeaning('待遇する'), wordMeaning('扱い')],
    [wordMeaning('感触'), wordMeaning('心地')],
    [wordMeaning('合わせ'), wordMeaning('組み合わせ')],
    [wordMeaning('対談する'), wordMeaning('話し合い')],
    [wordMeaning('並列する'), wordMeaning('平行する')],
    [wordMeaning('教習する'), wordMeaning('教え')],
    [wordMeaning('定める'), wordMeaning('確定する')],
    [wordMeaning('片付け'), wordMeaning('済ます')],
    [wordMeaning('合同する'), wordMeaning('合流する')],
    [wordMeaning('停止する'), wordMeaning('不通')],
    [wordMeaning('抗議する'), wordMeaning('異議')],
    [wordMeaning('逃げ出す'), wordMeaning('逃れる')],
    [wordMeaning('気立て'), wordMeaning('人格')],
    [wordMeaning('心情'), wordMeaning('心地')],
    [wordMeaning('繋がり'), wordMeaning('間柄')],
    [wordMeaning('打撃'), kanjiMeaning('撲')],
    [wordMeaning('経路'), kanjiMeaning('径')],
    [wordMeaning('化ける'), wordMeaning('化する')],
    [wordMeaning('合わす'), wordMeaning('組み合わせる')],
    [wordMeaning('治まる'), wordMeaning('弱まる')],
    [wordMeaning('非'), wordMeaning('錯誤')],
    [wordMeaning('無くす'), wordMeaning('取り除く')],
    [wordMeaning('取り扱う'), wordMeaning('対処する')],
    // Round 9.
    [wordMeaning('終了する'), wordMeaning('仕上がる')],
    [wordMeaning('片付ける'), wordMeaning('清掃する')],
    [wordMeaning('功績'), wordMeaning('達成する')],
    [wordMeaning('業績'), wordMeaning('果たす')],
    [wordMeaning('富む'), wordMeaning('富')],
    [wordMeaning('欠乏する'), wordMeaning('欠く')],
    [wordMeaning('合致する'), wordMeaning('同意する')],
    [wordMeaning('即する'), wordMeaning('合意する')],
    [wordMeaning('共鳴する'), wordMeaning('共感する')],
    [wordMeaning('志す'), wordMeaning('志向する')],
    [wordMeaning('受け止める'), wordMeaning('反応する')],
    [wordMeaning('大げさ'), wordMeaning('誇張する')],
    [wordMeaning('美'), kanjiMeaning('佳')],
    [wordMeaning('幼稚'), kanjiMeaning('稚')],
    [kanjiMeaning('償'), wordMeaning('弁償する')],
    [wordMeaning('縮める'), kanjiMeaning('縮')],
    [wordMeaning('縮まる'), kanjiMeaning('縮')],
    [wordMeaning('麻痺する'), kanjiMeaning('痺')],
    [kanjiMeaning('捗'), wordMeaning('進度')],
    [kanjiMeaning('衛'), wordMeaning('防衛する')],
    [kanjiMeaning('諾'), wordMeaning('合意する')],
    [wordMeaning('出くわす'), kanjiMeaning('遭')],
    [wordMeaning('冷やかす'), kanjiMeaning('揶')],
    [wordMeaning('頂'), kanjiMeaning('岳')],
    [wordMeaning('坊さん'), kanjiMeaning('坊')],
    [wordMeaning('下痢する'), kanjiMeaning('痢')],
    [kanjiMeaning('撮'), wordMeaning('撮影する')],
    [wordMeaning('器具'), kanjiMeaning('器')],
    [wordMeaning('司る'), kanjiMeaning('司')],
    [kanjiMeaning('丁'), wordMeaning('丁目')],
    [wordMeaning('孝行する'), kanjiMeaning('孝')],
    [wordMeaning('天皇'), kanjiMeaning('皇')],
    [wordMeaning('官僚'), kanjiMeaning('吏')],
    [wordMeaning('廃棄する'), kanjiMeaning('棄')],
    [wordMeaning('略奪する'), kanjiMeaning('奪')],
    [wordMeaning('就任する'), kanjiMeaning('就')],
    [kanjiMeaning('妊'), wordMeaning('妊娠する')],
    [wordMeaning('消耗する'), kanjiMeaning('耗')],
    [wordMeaning('該当する'), kanjiMeaning('該')],
    [kanjiMeaning('卸'), wordMeaning('卸す')],
    [wordMeaning('訴え'), kanjiMeaning('訴')],
    [kanjiMeaning('率'), wordMeaning('統率する')],
    [kanjiMeaning('看'), wordMeaning('看病する')],
    // Round 8.
    [wordMeaning('全般'), kanjiMeaning('般')],
    [wordMeaning('住居'), wordMeaning('家屋')],
    [kanjiMeaning('籍'), wordMeaning('戸籍')],
    [wordMeaning('頑固'), wordMeaning('意地')],
    [wordMeaning('比例する'), wordMeaning('比率')],
    [wordMeaning('多忙'), wordMeaning('慌ただしい')],
    [wordMeaning('慣行'), wordMeaning('慣例')],
    [wordMeaning('人体'), wordMeaning('肉体')],
    [wordMeaning('意気込む'), wordMeaning('意欲')],
    [kanjiMeaning('諮'), wordMeaning('協議する')],
    [kanjiMeaning('射'), kanjiMeaning('輝')],
    [kanjiMeaning('妬'), wordMeaning('羨ましい')],
    [kanjiMeaning('紛'), wordMeaning('混同する')],
    [kanjiMeaning('距'), wordMeaning('隔たる')],
    [kanjiMeaning('陵'), kanjiMeaning('丘')],
    [kanjiMeaning('恵'), wordMeaning('恵まれる')],
    [kanjiMeaning('熟'), wordMeaning('腕前')],
    [kanjiMeaning('遇'), wordMeaning('扱い')],
    [kanjiMeaning('康'), wordMeaning('健全')],
    // Round 7, N1 kanji.
    [kanjiMeaning('異'), wordMeaning('食い違う')],
    [kanjiMeaning('驚'), wordMeaning('驚かす')],
    [kanjiMeaning('乏'), wordMeaning('欠く')],
    [kanjiMeaning('概'), wordMeaning('大概')],
    [kanjiMeaning('騒'), wordMeaning('騒動')],
    [kanjiMeaning('儲'), wordMeaning('収益')],
    [kanjiMeaning('疎'), wordMeaning('疎か')],
    [kanjiMeaning('揃'), wordMeaning('揃い')],
    [kanjiMeaning('鬱'), wordMeaning('鬱陶しい')],
    [kanjiMeaning('検'), wordMeaning('点検する')],
    [kanjiMeaning('滞'), wordMeaning('遅れ')],
    [kanjiMeaning('錯'), wordMeaning('混同する')],
    [kanjiMeaning('授'), wordMeaning('教え')],
    [kanjiMeaning('濫'), wordMeaning('過多')],
    [kanjiMeaning('苛'), wordMeaning('苛々する')],
    [kanjiMeaning('憧'), kanjiMeaning('志')],
    [kanjiMeaning('愚'), wordMeaning('無茶')],
    [wordMeaning('下火'), kanjiMeaning('衰')],
    [wordMeaning('お手上げ'), kanjiMeaning('諦')],
    [wordMeaning('根気'), kanjiMeaning('粘')],
    [wordMeaning('削減する'), kanjiMeaning('削')],
    [kanjiMeaning('浸'), wordMeaning('ずぶ濡れ')],
    [wordMeaning('ずぶ濡れ'), kanjiMeaning('濡')],
    [kanjiMeaning('彙'), wordMeaning('収集する')],
    [kanjiMeaning('縁'), wordMeaning('繋がる')],
    [kanjiMeaning('鎖'), wordMeaning('繋げる')],
    [kanjiMeaning('恨'), wordMeaning('憤慨する')],
    [kanjiMeaning('斉'), wordMeaning('対等')],
    [kanjiMeaning('躾'), wordMeaning('養成する')],
    [kanjiMeaning('滅'), wordMeaning('台無し')],
    [kanjiMeaning('提'), kanjiMeaning('案')],
    [wordMeaning('取り締まり'), kanjiMeaning('監')],
    [kanjiMeaning('励'), kanjiMeaning('奮')],
    [kanjiMeaning('傑'), kanjiMeaning('佳')],
    [wordMeaning('善良'), kanjiMeaning('徳')],
    [kanjiMeaning('迫'), wordMeaning('差し掛かる')],
    [wordMeaning('放り出す'), kanjiMeaning('棄')],
    [wordMeaning('領域'), kanjiMeaning('圏')],
    // Round 6, N1 words and kanji.
    [wordMeaning('扱い'), wordMeaning('取り扱う')],
    [wordMeaning('締め切り'), wordMeaning('締め切る')],
    [wordMeaning('繋げる'), wordMeaning('繋がり')],
    [wordMeaning('作り'), wordMeaning('製作する')],
    [wordMeaning('刑罰'), wordMeaning('罰する')],
    [kanjiMeaning('刑'), wordMeaning('罰する')],
    [kanjiMeaning('懲'), wordMeaning('処罰する')],
    [kanjiMeaning('評'), wordMeaning('評論する')],
    [wordMeaning('妥当'), wordMeaning('適宜')],
    [wordMeaning('修飾する'), wordMeaning('飾り')],
    [wordMeaning('運輸'), wordMeaning('運送する')],
    [wordMeaning('調べ'), wordMeaning('取り調べる')],
    [wordMeaning('後回し'), wordMeaning('遅らす')],
    [wordMeaning('手回し'), wordMeaning('手配する')],
    [wordMeaning('割り当て'), wordMeaning('配分する')],
    [wordMeaning('招き'), kanjiMeaning('誘')],
    [wordMeaning('詫び'), kanjiMeaning('謝')],
    [wordMeaning('弛み'), kanjiMeaning('弛')],
    [wordMeaning('助け'), wordMeaning('補助する')],
    [wordMeaning('書き取り'), wordMeaning('記す')],
    [wordMeaning('定まる'), wordMeaning('確定する')],
    [wordMeaning('霞む'), wordMeaning('煙る')],
    [wordMeaning('住'), wordMeaning('居住する')],
    [wordMeaning('寄与する'), kanjiMeaning('貢')],
    [wordMeaning('寄与する'), kanjiMeaning('献')],
    [wordMeaning('結晶する'), kanjiMeaning('晶')],
    [wordMeaning('急かす'), wordMeaning('催促する')],
    [wordMeaning('推定する'), wordMeaning('推測する')],
    [wordMeaning('達成する'), wordMeaning('到達する')],
    [wordMeaning('戦闘する'), wordMeaning('戦')],
    [wordMeaning('申し込み'), wordMeaning('応募する')],
    [wordMeaning('日頃'), wordMeaning('通常')],
    [wordMeaning('志す'), kanjiMeaning('志')],
    [wordMeaning('志望する'), kanjiMeaning('志')],
    [kanjiMeaning('緩'), wordMeaning('緩める')],
    [wordMeaning('予想する'), wordMeaning('見込み')],
    [wordMeaning('草臥れる'), wordMeaning('消耗する')],
    [wordMeaning('放射する'), wordMeaning('放射能')],
    [wordMeaning('退屈'), kanjiMeaning('飽')],
    [wordMeaning('馬鹿馬鹿しい'), kanjiMeaning('愚')],
    [wordMeaning('根本'), wordMeaning('起源')],
    [kanjiMeaning('遂'), kanjiMeaning('功')],
    [kanjiMeaning('検'), wordMeaning('調べ')],
    [kanjiMeaning('玄'), wordMeaning('神秘')],
    [kanjiMeaning('雅'), wordMeaning('気品')],
    [kanjiMeaning('悟'), kanjiMeaning('啓')],
    [kanjiMeaning('頑'), wordMeaning('意地')],
    [kanjiMeaning('怠'), wordMeaning('疎か')],
    [kanjiMeaning('磁'), wordMeaning('磁気')],
    [kanjiMeaning('些'), wordMeaning('些事')],
    [kanjiMeaning('濡'), wordMeaning('湿気る')],
    [kanjiMeaning('阻'), kanjiMeaning('障')],
    [kanjiMeaning('唯'), wordMeaning('単独')],
    [kanjiMeaning('嫌'), wordMeaning('憎しみ')],
    [kanjiMeaning('異'), wordMeaning('差異')],
    [kanjiMeaning('染'), wordMeaning('染まる')],
    [kanjiMeaning('巧'), wordMeaning('手際')],
    [wordMeaning('落ち着き'), kanjiMeaning('穏')],
    // Shared through hidden items: the noun stays a noun, the verb a verb.
    [wordMeaning('借り'), wordMeaning('拝借する')],
    [wordMeaning('お手上げ'), kanjiMeaning('諦')],
    [wordMeaning('詫び'), kanjiMeaning('謝')],
    [wordMeaning('売り出し'), wordMeaning('売り出す')],
    [wordMeaning('刑罰'), wordMeaning('処罰する')],
    [wordMeaning('頑固'), wordMeaning('意地')],
    [wordMeaning('加速する'), wordMeaning('加速度')],
    [wordMeaning('勘違いする'), wordMeaning('行き違い')],
  ]
  for (const [a, b] of pairs) for (const [x, y] of [[a, b], [b, a]]) expect(meaningQuestion('q', 'q', x, [y], seeded(1)).choices, `${x} with ${y}`).toEqual([x])
})

test('one reading spans several kanji only for words read as a whole', () => {
  const spans = new Set<string>()
  for (const [, f] of allFurigana()) for (const [t, r] of f) if (r && [...t].filter((c) => KANJI.test(c)).length > 1 && !WHOLE.has(t)) spans.add(`${t}[${r}]`)
  expect([...spans]).toEqual([])
})

test('readings fixed in the review stay fixed', () => {
  const pieces = new Map<string, string[]>()
  for (const [where, f] of allFurigana()) pieces.set(where, [...(pieces.get(where) ?? []), show(f)])
  const get = (ja: string) => pieces.get(ja)?.join(' ')
  expect(get('庭の土を触りました。')).toContain('土[つち]')
  expect(get('家族は四人です。')).toContain('四[よ]人[にん]')
  expect(get('何色がいいですか。')).toContain('何[なに]色[いろ]')
  expect(get('四時まで待ちます。')).toContain('四[よ]時[じ]')
  expect(get('たばこを止めなくてはならない。')).toContain('止[や]')
  expect(get('四月に日本へ行きます。')).toContain('日本[にほん]')
  expect(get('娘は今年で十になります。')).toContain('十[とお]')
  expect(get('年に一度、実家に帰ります。')).toContain('年[ねん]')
  expect(get('間に合う')).toBe('間[ま]に合[あ]う')
  for (const [, f] of allFurigana()) expect(show(f)).not.toContain('手[って]')
})

test('each kanji card teaches a reading its example word really uses, and marks it', () => {
  const card = (c: string) => courses.flatMap((x) => x.kanji).find((k) => k.char === c)!
  expect(card('右').readings[1]).toMatchObject({ kind: 'on', kana: 'ゆう', example: { word: '左右' } })
  expect(card('何').readings.find((r) => r.kana === 'なん')?.kind).toBe('kun')
  // 少し (N5, JMdict 1348870) was used in examples but never taught.
  expect(card('少').readings.find((r) => r.kana === 'すこし')?.example).toMatchObject({ word: '少し', furigana: [['少', 'すこ'], ['し']] })
  expect(courses.find((c) => c.covered['1348870'])?.covered['1348870']).toBe('少')
  for (const c of courses) for (const k of c.kanji) expect(k.highlights.every((h) => h !== null), k.char).toBe(true)
})

test('N5 and N4 words filled from Waller stay taught, with JmdictFurigana readings', () => {
  const taught = new Map<string, Furigana | undefined>()
  for (const c of courses) {
    for (const w of c.words) taught.set(`${w.word}|${w.reading}`, w.furigana)
    for (const w of Object.values(c.coveredWords)) taught.set(`${w.word}|${w.reading}`, undefined)
  }
  for (const w of '自分|じぶん 本当|ほんとう 多分|たぶん 毎年|まいとし 必ず|かならず 全然|ぜんぜん 例えば|たとえば 特に|とくに 気分|きぶん 分ける|わける'.split(' '))
    expect(taught.has(w), w).toBe(true)
  const days: Record<string, string> = {
    '一日|ついたち': '一日[ついたち]', '二日|ふつか': '二日[ふつか]', '三日|みっか': '三[みっ]日[か]', '四日|よっか': '四[よっ]日[か]',
    '五日|いつか': '五[いつ]日[か]', '六日|むいか': '六[むい]日[か]', '七日|なのか': '七[なの]日[か]', '八日|ようか': '八[よう]日[か]',
    '九日|ここのか': '九[ここの]日[か]', '十日|とおか': '十[とお]日[か]', '二十日|はつか': '二十日[はつか]',
  }
  for (const [w, f] of Object.entries(days)) expect(show(taught.get(w) ?? []), w).toBe(f)
  // 誰 has no Waller kanji level, so its card and the words 誰 and 誰か sit in the N1 course.
  const n1 = courses.find((c) => c.level === 'N1')!
  expect(n1.kanji.find((k) => k.char === '誰')?.readings.map((r) => r.example?.word)).toEqual(['誰'])
  expect(n1.covered['1416830']).toBe('誰')
  expect(show(n1.words.find((w) => w.id === '1416840')?.furigana ?? [])).toBe('誰[だれ]か')
})

test('一日 in grammar sentences about "a day" reads いちにち, not ついたち (the 1st)', () => {
  const ex = (id: string, ja: string) => grammar.find((g) => g.id === id)!.examples.find((e) => e.ja === ja)!
  expect(show(ex('n2-semete', '一日にせめて二回は歯を磨くべきだ。').furigana)).toMatch(/^一\[いち\]日\[にち\]/)
  expect(show(ex('n1-taritomo', '一日たりとも英語から離れるな。').furigana)).toMatch(/^一\[いち\]日\[にち\]/)
  expect(show(ex('n1-ni-shite', 'ローマは一日にして成らず。').furigana)).toContain('一[いち]日[にち]')
})

test('a door that opens by itself reads 開[あ]く, not 開[ひら]く', () => {
  const ex = grammar.find((g) => g.id === 'n3-koto-ni')!.examples.find((e) => e.ja === '不思議なことに、ドアはひとりでに開いた。')!
  expect(show(ex.furigana)).toContain('開[あ]いた')
})

test('grammar examples show their own pattern', () => {
  const p = (id: string) => grammar.find((g) => g.id === id)!
  expect(p('n5-doushite').examples.every((e) => e.form === 'どうして')).toBe(true)
  expect(p('n5-ga').examples.map((e) => e.ja)).not.toContain('何が飲みたい？')
  for (const g of grammar)
    for (const e of g.examples) {
      expect(e.ja.slice(e.at, e.at + e.form.length), `${g.id}: ${e.ja}`).toBe(e.form)
      // A sentence written for Komichi has no Tatoeba number; a Tatoeba sentence keeps one.
      expect(typeof e.sourceId).toBe('string')
    }
})

test('N2 and N1 fixes from the independent review stay fixed', () => {
  const card = (c: string) => courses.flatMap((x) => x.kanji).find((k) => k.char === c)!
  // 分 is on Waller's N5 list (missing from kanji-data), so it sits in the N5 course.
  expect(courses[0].kanji.some((k) => k.char === '分')).toBe(true)
  expect(courses.slice(1).some((c) => c.kanji.some((k) => k.char === '分'))).toBe(false)
  expect(card('贅').readings[0].kana).toBe('ぜい')
  expect(card('頑').readings[1].kana).toBe('かたくな')
  expect(card('莫').meaning).not.toContain('vast')
  // Bare spellings teach their everyday reading, not a rare or literary one.
  const upper = [n2, n1] as unknown as Course[]
  const taught = upper.flatMap((c) => [...c.words, ...Object.values(c.coveredWords)])
  const reading = (w: string) => taught.filter((x) => x.word === w).map((x) => x.reading)
  expect(reading('潮')).toEqual(['しお'])
  expect(reading('基')).toEqual(['もと'])
  expect(reading('敵')).toEqual(['てき'])
  expect(reading('上下')).toEqual(['じょうげ'])
  expect(reading('一目')).toEqual(['ひとめ'])
  expect(reading('寒気')).toEqual(['さむけ'])
  for (const [w, r] of [['機', 'き'], ['代', 'だい'], ['長', 'ちょう']]) expect(reading(w), w).toEqual([r])
  // 文 ぶん, 生 なま and 際 さい are N3 words (Waller) and are taught in the N3 course.
  const n3words = (n3 as unknown as Course).words
  for (const [w, r] of [['文', 'ぶん'], ['生', 'なま'], ['際', 'さい']]) expect(n3words.filter((x) => x.word === w).map((x) => x.reading), w).toEqual([r])
  expect(reading('斜')).toEqual([])
  // Near-synonyms carry glosses a learner can tell apart.
  const gloss = (w: string) => taught.find((x) => x.word === w)!.meaning
  for (const [a, b] of [['固有', '特有'], ['見地', '視点'], ['容積', '体積'], ['原典', '原文'], ['森林', '森'], ['一部分', '一部'], ['野外', '屋外'], ['元首', '君主'], ['標準', '基準'], ['原点', '起点']])
    expect(gloss(a), a).not.toBe(gloss(b))
  expect(card('旦').meaning).not.toContain('New Year')
  // Pass 3: dictionary kana, real example words, no sandhi-only readings.
  expect(card('遣').readings[1].kana).toBe('つかう')
  expect(card('丼').readings[1]).toMatchObject({ kind: 'kun', kana: 'どん' })
  expect(card('羽').readings[1].example?.word).toBe('一羽')
  expect(card('縁').readings.map((r) => r.kana)).not.toContain('ねん')
  expect(reading('暫く')).toEqual(['しばらく'])
  for (const [a, b] of [['討議する', '討論する'], ['討論する', '論議する'], ['非', '過ち'], ['行列する', '整列する'], ['広げる', '広める']]) expect(gloss(a), a).not.toBe(gloss(b))
  for (const w of ['大事', '音', '潜る']) expect(reading(w)).not.toContain({ 大事: 'おおごと', 音: 'ね', 潜る: 'くぐる' }[w])
  for (const [ja, f] of allFurigana()) if (ja.includes('日本')) expect(show(f), ja).toContain('日本[にほん]')
  const get = (ja: string) => show(upper.flatMap((c) => Object.values(c.examples).flat()).find((e) => e.ja === ja)!.furigana!)
  expect(get('いい厄介払いだ。')).toContain('払[ばら]')
  expect(get('下痢止めです。')).toContain('止[ど]')
  expect(get('彼は冒険好きだ。')).toContain('好[ず]')
  // Pass 4: 準じる is じゅん plus じる, not a kun reading; 襁 alone is swaddling cloth.
  expect(card('準').readings.map((r) => r.kana)).toEqual(['じゅん'])
  expect(card('襁').meaning).toContain('swaddling')
  // Pass 6: のう (反応) is a sound change after ん, and ぼこ only lives inside 凸凹; teach the real on readings.
  expect(card('応').readings.map((r) => r.kana)).not.toContain('のう')
  expect(card('凹').readings[1]).toMatchObject({ kind: 'on', kana: 'おう', example: { word: '凹凸' } })
  expect(card('拳').readings[1]).toMatchObject({ kind: 'on', kana: 'けん', example: { word: '拳銃' } })
  expect(get('彼は塀に梯子を掛けた。')).toContain('梯子[はしご]')
  expect(get('彼は環境に順応した。')).toContain('順[じゅん]応[のう]')
  expect(get('睡眠不足が響いてきた。')).toContain('不[ぶ]足[そく]')
  const word = (w: string) => show(upper.flatMap((c) => c.words).find((x) => x.word === w)!.furigana!)
  expect(word('反応する')).toBe('反[はん]応[のう]する')
  expect(word('凸凹する')).toBe('凸[でこ]凹[ぼこ]する')
  expect(word('梯子する')).toBe('梯子[はしご]する')
  expect(word('出鱈目')).toBe('出[で]鱈[たら]目[め]')
  expect(word('余所')).toBe('余[よ]所[そ]')
})

test('near-synonym grammar meanings never show up together as two right answers', () => {
  const meaning = (id: string) => grammar.find((g) => g.id === id)!.meaning
  const groups = [
    ['n2-omake-ni', 'n2-shikamo', 'n2-sono-ue', 'n2-ue-ni', 'n2-ni-kuwaete', 'n2-nao'],
    ['n2-neba-naranai', 'n2-zaru-o-enai', 'n2-yori-shikata-ga-nai', 'n2-yori-hoka-nai', 'n2-nai-wake-ni-wa-ikanai'],
    ['n2-te-tamaranai', 'n2-te-shikata-ga-nai', 'n2-te-naranai'],
    ['n2-te-touzen-da', 'n2-no-mo-touzen-da', 'n2-no-mo-mottomo-da', 'n2-mono-da'],
    ['n2-koto-ka', 'n2-mono-da'],
    ['n2-kara-miru-to', 'n2-kara-suru-to', 'n2-jou'],
    ['n2-wo-nozoite', 'n2-igai'],
    ['n2-dake-atte', 'n2-sasuga'],
    ['n2-kko-nai', 'n2-mono-ka'],
    ['n2-tachimachi', 'n2-tadachi-ni'],
    ['n2-ni-shitagatte', 'n2-ni-oujite'],
    ['n2-kanenai', 'n2-osore-ga-aru'],
    ['n2-ni-sugi-nai', 'n2-de-shika-nai'],
    ['n2-sue-ni', 'n2-iyoiyo'],
    ['n2-sue-ni', 'n2-ageku'],
    ['n2-ni-kimatte-iru', 'n2-tashika-ni'],
    ['n2-te-wa-naranai', 'n2-mono-dewa-nai'],
    ['n3-sono-tame-ni', 'n3-sono-kekka'],
    ['n3-wake-ga-nai', 'n3-masaka', 'n3-totemo-nai'],
    ['n3-ta-totan-ni', 'n3-shidai'],
    ['n3-kakeru', 'n3-you-to-suru'],
    ['n3-n-datte', 'n3-to-iu-koto-da'],
    ['n3-ppoi', 'n3-gachi'],
    ['n3-tsumari', 'n3-sunawachi'],
    ['n1-biru', 'n1-meku'],
    ['n1-wo-kaerimizu', 'n1-ikan-ni-kakawarazu'],
    ['n1-nari', 'n1-ya-ina-ya'],
    ['n2-nomi-narazu', 'n2-bakari-ka'],
    ['n2-te-ite-wa', 'n2-te-wa'],
    ['n2-hatashite', 'n2-sasuga', 'n2-dake-atte'],
    ['n2-ageku', 'n2-iyoiyo'],
    ['n2-te-demo', 'n2-to-shite-mo', 'n2-tatte', 'n2-tomo', 'n2-ni-seyo'],
    ['n3-amari-ni-mo', 'n3-amari'],
    ['n3-ni-shite-mo', 'n3-doushitemo'],
    ['n3-to-tomo-ni', 'n3-au'],
    ['n4-sou-hearsay', 'n4-rashii'],
    ['n3-okage-de', 'n3-sei-de', 'n3-nazenara', 'n3-mono'],
    ['n4-koto-ni-suru', 'n4-ni-suru'],
    ['n3-gimi', 'n3-ppoi'],
    ['n1-tokoro-o', 'n1-to-iedomo'],
    ['n1-taritomo', 'n1-sura', 'n1-to-iedomo'],
    ['n1-ikan-ni-kakawarazu', 'n1-you-ga-you-to', 'n1-de-are'],
    ['n1-hodo-no-koto-dewa-nai', 'n1-made-mo-nai', 'n1-ni-wa-oyobanai'],
    ['n1-nami', 'n1-mo-douzen-da'],
    ['n3-kuse-ni', 'n3-nagara-mo'],
    ['n3-ni-tsurete', 'n3-to-tomo-ni'],
    ['n3-moshimo-tara', 'n3-to-shitara'],
    ['n3-mushiro', 'n3-to-iu-yori'],
    ['n3-mushiro', 'n3-kaette'],
    ['n3-amari', 'n3-hodo', 'n3-kurai'],
    ['n3-you-to-suru', 'n3-te-goran'],
    ['n3-saichuu-ni', 'n3-uchi-ni', 'n3-tsuide-ni'],
    ['n5-te-and', 'n5-sorekara'],
    ['n5-sorekara', 'n5-te-kara', 'n5-ato-de'],
    ['n4-mitai', 'n4-you-da', 'n4-rashii', 'n4-sou-looks'],
    ['n4-to-iu', 'n4-tte'],
    ['n4-te-kudasaru', 'n4-te-kureru'],
    ['n4-mama', 'n4-te-oku'],
    ['n4-you-ni', 'n4-tame-ni'],
    ['n4-yotei', 'n4-tsumori'],
    ['n4-tsuzukeru', 'n4-te-iku'],
    ['n4-dasu', 'n4-hajimeru'],
    ['n2-ni-tsuki', 'n2-goto-ni'],
    ['n2-ni-kakawarazu', 'n2-wo-towazu', 'n2-ni-seyo'],
    ['n2-you-ga-nai', 'n2-kko-nai', 'n2-kaneru', 'n2-uru-enai'],
    ['n2-ni-sugi-nai', 'n2-de-shika-nai', 'n2-nomi'],
    ['n1-dou-nimo-nai', 'n1-yashinai'],
    ['n1-ikanaru', 'n1-de-are'],
    ['n1-wo-mono-tomo-sezu', 'n1-wo-kaerimizu'],
    ['n1-to-iedomo', 'n1-de-are', 'n1-ta-tokoro-de'],
    ['n4-ou-to-omou', 'n4-tsumori'],
    ['n4-to-ka', 'n4-you-na'],
    ['n4-tari', 'n4-to-ka'],
    ['n4-to-ka', 'n4-demo'],
    ['n4-nikui', 'n4-nakanaka'],
    ['n3-wa-mochiron', 'n3-dake-de-naku', 'n3-bakari-de-naku'],
    ['n3-sono-tame-ni', 'n3-okage-de', 'n3-sei-de', 'n3-nazenara', 'n3-mono'],
    ['n3-to-iu-yori', 'n3-kaette'],
    ['n3-to-iu-yori', 'n3-mushiro'],
    ['n3-ni-tsurete', 'n3-ba-hodo'],
    ['n1-hame-ni-naru', 'n1-wo-yogi-naku-sareru'],
    // "even" and "because" are hidden items on these two, so their glosses read plainly.
    ['n1-taritomo', 'n3-sae', 'n1-sura'],
    ['n3-okage-de', 'n5-kara-reason', 'n4-node'],
  ]
  for (const group of groups)
    for (const a of group)
      for (const b of group) {
        if (a === b) continue
        const q = meaningQuestion(a, a, meaning(a), [meaning(b)], seeded(1))
        expect(q.choices, `${a} with ${b}`).toEqual([meaning(a)])
      }
  // をいいことに is the selfish one: its gloss says so, so it can't pass for を機に.
  expect(meaning('n1-wo-ii-koto-ni')).toContain('unfair')
  // ごとく is "like"; "as if" stays with とばかりに and んばかりに, and "even if" with たとえ〜ても.
  expect(meaning('n1-gotoki')).not.toContain('as if')
  expect(meaning('n3-to-itte-mo')).not.toContain('even if')
})

test('grammar notes split words the JmdictFurigana way, and attach lines list the common forms', () => {
  const p = (id: string) => grammar.find((g) => g.id === id)!
  expect(show(p('n3-ageru-agaru').noteFurigana!)).toContain('出[で]来[き]上[あ]がる')
  expect(show(p('n1-wo-motte').noteFurigana!)).toContain('本[ほん]日[じつ]')
  expect(show(p('n3-kara-iu-to').noteFurigana!)).toContain('立[たち]場[ば]')
  // 甲斐 is one word under one reading, かい.
  expect(show(p('n2-kai-ga-aru').noteFurigana!)).toContain('甲斐[かい]')
  for (const e of p('n2-kai-ga-aru').examples) expect(show(e.furigana), e.ja).toContain('甲斐[かい]')
  expect(p('n1-kiri-ga-nai').attach).toContain('たら')
  expect(p('n3-ikura-temo').attach).not.toContain('い-adjective + くても')
})

test('meanings the Language Expert corrected on Dec 16, 2026, on every screen that shows them', () => {
  const want: Record<string, string> = {
    忘れる: 'to forget; to leave behind by mistake',
    定食: 'set meal; fixed-price meal',
    頭脳: 'intelligence; brains',
  }
  const shown = courses.flatMap((c) => [
    ...c.words,
    ...Object.values(c.coveredWords ?? {}),
    ...c.kanji.flatMap((k) => k.readings.flatMap((r) => (r.example ? [r.example] : []))),
  ])
  for (const [word, meaning] of Object.entries(want)) {
    const all = shown.filter((x) => x.word === word)
    expect(all.length, word).toBeGreaterThan(0)
    for (const x of all) expect(x.meaning, word).toBe(meaning)
  }
})
