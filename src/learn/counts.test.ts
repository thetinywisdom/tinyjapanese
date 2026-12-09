import course from '@/content/course'
import { emptyProgress } from '@/lib/progress/store'
import { counts } from './counts'
import { learnItem } from './schedule'

test('a fresh learner has learned nothing of 80 kanji and 113 words', () => {
  expect(counts(course, emptyProgress())).toEqual({
    kanjiLearned: 0,
    kanjiTotal: 80,
    wordsKnown: 0,
    wordsTotal: 113,
    kanaLearned: 0,
    kanaTotal: 208,
  })
})

test('learning 上 brings the words it teaches', () => {
  const p = { ...emptyProgress(), items: { 'kanji:上': learnItem('kanji:上', 0) } }
  const coveredBy上 = Object.values(course.covered).filter((c) => c === '上').length
  expect(coveredBy上).toBeGreaterThan(0)
  expect(counts(course, p)).toMatchObject({ kanjiLearned: 1, wordsKnown: coveredBy上 })
})

test('ids that are not in the course are ignored', () => {
  const p = { ...emptyProgress(), items: { 'kanji:龍': learnItem('kanji:龍', 0), 'word:0': learnItem('word:0', 0) } }
  expect(counts(course, p)).toMatchObject({ kanjiLearned: 0, wordsKnown: 0 })
})

test('kana count on their own', () => {
  const p = { ...emptyProgress(), items: { 'kana:あ': learnItem('kana:あ', 0), 'kana:ア': learnItem('kana:ア', 0) } }
  expect(counts(course, p)).toMatchObject({ kanaLearned: 2, kanaTotal: 208, kanjiLearned: 0 })
})

test('practice verbs follow the level a learner has reached', async () => {
  const { loadAllLevels } = await import('@/content/levels')
  const { practiceVerbs } = await import('./counts')
  await loadAllLevels()
  const words = (startLevel: 'N5' | 'N3' | 'N1') => practiceVerbs(course, { ...emptyProgress(), settings: { ...emptyProgress().settings, startLevel } }).map((v) => v.word)
  expect(words('N5')).not.toContain('信じる')
  expect(words('N3')).toContain('信じる')
  expect(words('N3')).not.toContain('預ける')
  expect(words('N1')).toContain('遮る')
})
