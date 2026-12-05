import course from '@/content/course'
import { describeItems } from './describe'
import type { LessonItem } from './lesson'

const k: LessonItem = { kind: 'kanji', id: 'kanji:一', kanji: course.kanji[0] }
const w: LessonItem = { kind: 'word', id: `word:${course.words[0].id}`, word: course.words[0] }

test('names what a lesson holds', () => {
  expect(describeItems([k, k, k, k, k])).toBe('5 kanji')
  expect(describeItems([w, w, k, k, k])).toBe('3 kanji and 2 words')
  expect(describeItems([w])).toBe('1 word')
  expect(describeItems([k, w])).toBe('1 kanji and 1 word')
})
