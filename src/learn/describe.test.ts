import course from '@/content/course'
import kanaCourse from '@/content/kana-course'
import { describeItems, itemText } from './describe'
import type { LessonItem } from './lesson'

const k: LessonItem = { kind: 'kanji', id: 'kanji:一', kanji: course.kanji[0] }
const w: LessonItem = { kind: 'word', id: `word:${course.words[0].id}`, word: course.words[0] }

test('names what a lesson holds', () => {
  expect(describeItems([k, k, k, k, k])).toBe('5 kanji')
  expect(describeItems([w, w, k, k, k])).toBe('3 kanji and 2 words')
  expect(describeItems([w])).toBe('1 word')
  expect(describeItems([k, w])).toBe('1 kanji and 1 word')
})

test('kana lessons say which script', () => {
  const kana = (char: string) => ({ kind: 'kana' as const, id: `kana:${char}`, kana: kanaCourse.find((x) => x.char === char)! })
  expect(describeItems([kana('あ'), kana('い'), kana('う')])).toBe('3 hiragana')
  expect(describeItems([kana('ア')])).toBe('1 katakana')
  expect(itemText(kana('きゃ'))).toBe('きゃ')
})
