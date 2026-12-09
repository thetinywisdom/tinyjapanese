import course from '@/content/course'
import { meaningQuestion, meaningWords as words, readingQuestions } from './questions'
import { seeded } from './random'

const pool = [...course.kanji.map((k) => k.meaning), ...course.words.map((w) => w.meaning)]

test('日 gives one reading question per reading, with its highlight', () => {
  const k = course.kanji.find((x) => x.char === '日')!
  const qs = readingQuestions(k)
  expect(qs).toHaveLength(3)
  expect(qs[1]).toMatchObject({ type: 'reading', itemId: 'kanji:日', word: '日曜日', highlight: { start: 0, end: 1, sound: 'にち' } })
  expect(qs[1].accepted).toEqual(expect.arrayContaining(['にち']))
  expect(qs[1].others).toEqual(expect.arrayContaining(['ひ', 'び']))
  expect(qs[1].others).not.toContain('にち')
})

test.each([...course.kanji.map((k) => [k.char, k.meaning]), ...course.words.map((w) => [w.word, w.meaning])])(
  '%s: four distinct choices, none sharing a word',
  (char, meaning) => {
    for (let seed = 1; seed <= 20; seed++) {
      const q = meaningQuestion(`item:${char}`, char, meaning, pool, seeded(seed))
      expect(q.choices).toHaveLength(4)
      expect(new Set(q.choices).size).toBe(4)
      expect(q.choices).toContain(meaning)
      const seen = new Set<string>()
      for (const c of q.choices)
        for (const w of words(c)) {
          expect(seen.has(w), `${char}: "${w}" twice in ${q.choices.join(' | ')}`).toBe(false)
          seen.add(w)
        }
    }
  },
)

test('"to leave" and "leave" are the same word, so 出 never offers another right answer', () => {
  const other = 'to go out (e.g. to a party); to leave'
  for (let seed = 0; seed < 300; seed++) {
    const q = meaningQuestion('kanji:出', '出', 'exit; leave; put out', [other, 'water', 'fire', 'tree', 'gold', 'sky'], seeded(seed))
    expect(q.choices).not.toContain(other)
  }
})

test('the same seed gives the same choices', () => {
  const a = meaningQuestion('kanji:木', '木', 'tree; wood', pool, seeded(7))
  const b = meaningQuestion('kanji:木', '木', 'tree; wood', pool, seeded(7))
  expect(a.choices).toEqual(b.choices)
})

test.each([
  ['be luxuriant', 'luxuriant'],
  ['be sold out', 'sold out'],
  ['to be sold out', 'sold out'],
  ['to be worth', 'worth'],
  ['the masses', 'masses'],
  ['pitch-black', 'pitch black'],
  ['correspond (to)', 'correspond to'],
  ['apply (for)', 'apply for'],
  ['(in) one go', 'in one go'],
  ['not only ... but also', 'not only … but also'],
  ['brains', 'brain'],
  ['the streets', 'street'],
  ['customs', 'custom'],
])('"%s" and "%s" count as the same meaning', (a, b) => {
  expect(words(a).some((w) => words(b).includes(w))).toBe(true)
})

test('a gloss keeps both readings of its brackets, with no double spaces', () => {
  expect(words('cannot (do) at all')).toEqual(['cannot at all', 'cannot do at all'])
  expect(words('to leave; leave (a place, a job)')).toEqual(['leave', 'leave a place, a job'])
})

test('a final "s" goes, but not from "ss"', () => {
  expect(words('the streets')).toEqual(['street'])
  expect(words('brains; nerves')).toEqual(['brain', 'nerve'])
  expect(words('glass')).toEqual(['glass'])
  expect(words('the masses')).toEqual(['masse'])
})

test('"brains" and "brain" are never both choices', () => {
  for (let seed = 0; seed < 50; seed++) {
    const q = meaningQuestion('word:頭脳', '頭脳', 'brains', ['brain', 'water', 'fire', 'tree', 'gold', 'sky'], seeded(seed))
    expect(q.choices).not.toContain('brain')
  }
})

test('two look-alike glosses are never both choices', () => {
  for (let seed = 0; seed < 50; seed++) {
    const q = meaningQuestion('kanji:茂', '茂', 'be luxuriant', ['luxuriant', 'water', 'fire', 'tree', 'gold', 'sky'], seeded(seed))
    expect(q.choices).not.toContain('luxuriant')
  }
})

test('a second reading that is just as right is accepted, never taught (the Language Expert’s list)', async () => {
  const { loadAllLevels } = await import('@/content/levels')
  const { wordQuestions } = await import('./questions')
  const also = (await import('@/content/data/also-accepted.json')).default as { words: Record<string, string[]>; kanji: Record<string, string[]> }
  await loadAllLevels()
  // Every word and kanji on the list is in the course.
  // (A word a kanji card covers today is asked once it's taught: 脅かす moves to taught in the content work.)
  for (const id of Object.keys(also.words)) expect(course.words.some((w) => w.id === id) || id in course.coveredWords, id).toBe(true)
  for (const k of Object.keys(also.kanji))
    expect(
      course.kanji.some((c) => c.char === k),
      k,
    ).toBe(true)
  // 白髪: しらが as taught, はくはつ also right.
  const shiraga = course.words.find((w) => w.id === '1583050')!
  const [q] = wordQuestions(shiraga, [], seeded(1))
  expect(q.type === 'word-reading' && q.accepted).toEqual(expect.arrayContaining(['しらが', 'はくはつ']))
  // 中 on its own takes うち too; inside a word it doesn't.
  const naka = course.kanji.find((k) => k.char === '中')!
  const qs = readingQuestions(naka)
  const alone = qs.filter((x) => x.word === '中')
  for (const x of alone) expect(x.accepted).toContain('うち')
  for (const x of qs.filter((x) => x.word !== '中')) expect(x.accepted).not.toContain('うち')
})
