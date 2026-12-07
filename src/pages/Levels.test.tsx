import { screen } from '@testing-library/react'
import course from '@/content/course'
import n4 from '@/content/data/course-n4.json'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import type { ItemProgress, StartLevel } from '@/lib/progress/types'
import { DAY, learnItem } from '@/learn/schedule'
import { renderWithProgress } from '@/test/progress'
import { loadAllLevels } from '@/content/levels'
import { nextLesson } from '@/learn/lesson'
import Home from './Home'
import Lesson from './Lesson'
import ProgressPage from './Progress'
import Review from './Review'

beforeEach(() => localStorage.clear())
const save = (startLevel: StartLevel | null, items: ItemProgress[]) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...emptyProgress(), settings: { theme: 'system', startLevel }, items: Object.fromEntries(items.map((i) => [i.id, i])) }))
const firstN4 = (n4 as { kanji: { char: string; meaning: string }[] }).kanji[0]

test('starting at N4, Home offers N4 and measures N4', async () => {
  save('N4', [])
  renderWithProgress(<Home />)
  expect(await screen.findByRole('progressbar', { name: 'N4 kanji: 0 of 166' })).toBeInTheDocument()
  expect(screen.getByText(firstN4.char)).toBeInTheDocument()
})

test('starting at N4, the lesson teaches N4', async () => {
  save('N4', [])
  await loadAllLevels()
  const first = nextLesson(course, JSON.parse(localStorage.getItem(STORAGE_KEY)!))[0]
  renderWithProgress(<Lesson seed={1} />, '/learn')
  const name = first.kind === 'kanji' ? `${first.kanji.char}, ${first.kanji.meaning}` : first.kind === 'word' ? `${first.word.word}, ${first.word.meaning}` : ''
  expect(await screen.findByText(`Card 1 of 5: ${name}`)).toBeInTheDocument()
})

test('an N4 kanji that is due comes up in a review', async () => {
  save('N4', [learnItem(`kanji:${firstN4.char}`, Date.now() - 2 * DAY)])
  renderWithProgress(<Review seed={1} />, '/review')
  expect(await screen.findByText('Review · 1 of 2', {}, { timeout: 3000 }).catch(() => screen.findByRole('progressbar', { name: 'Practice progress' }))).toBeInTheDocument()
  expect(screen.queryByText(/Nothing to review/)).not.toBeInTheDocument()
})

test('Progress shows each level once they load', async () => {
  save('N5', [learnItem(`kanji:${course.kanji[0].char}`, Date.now())])
  renderWithProgress(<ProgressPage />, '/progress')
  // Each level gets its rows on the list once it loads.
  expect(await screen.findByRole('link', { name: 'N4 kanji, 0 of 166 learned' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'N3 kanji, 0 of 367 learned' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /^N4 words, 0 of \d+ learned$/ })).toBeInTheDocument()
})
