import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import course from '@/content/course'
import { kanjiId } from '@/learn/questions'
import { DAY, learnItem, placeItem } from '@/learn/schedule'
import { ProgressProvider } from '@/lib/progress/useProgress'
import { seedProgress } from '@/test/progress'
import ProgressPage from './Progress'
import ProgressSection from './ProgressSection'

beforeEach(() => localStorage.clear())

function renderAt(path: string) {
  return render(
    <ProgressProvider storage={localStorage}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/progress/:section" element={<ProgressSection />} />
        </Routes>
      </MemoryRouter>
    </ProgressProvider>,
  )
}

const known = (id: string) => ({ ...learnItem(id, Date.now() - 40 * DAY), intervalDays: 35, streak: 4 })
const rows = () =>
  within(screen.getByRole('list', { name: 'Sections', hidden: true }))
    .getAllByRole('link', { hidden: true })
    .map((l) => l.getAttribute('aria-label'))
    .filter((l) => l?.endsWith('learned'))

test('one row per section, each with learned out of total', () => {
  seedProgress([...course.kanji.slice(0, 22).map((k) => learnItem(kanjiId(k.char), Date.now())), known(kanjiId('日'))])
  renderAt('/progress')
  expect(screen.getByRole('button', { name: /All tiles/ })).toBeInTheDocument()
  const names = rows()
  expect(names.slice(0, 4)).toEqual(['Hiragana, 0 of 104 learned', 'Katakana, 0 of 104 learned', 'N5 kanji, 23 of 80 learned', expect.stringMatching(/^N5 words, \d+ of 113 learned$/)])
  expect(names).toContain('Verb forms, 0 of 16 learned')
  expect(names).toContain('N5 grammar, 0 of 94 learned')
  const legend = screen.getByRole('list', { name: 'What the tiles mean' })
  for (const s of [/\d+ mastered/, /\d+ learning/, /[\d,]+ not started/]) expect(within(legend).getByText(s)).toBeInTheDocument()
})

test('a tile on the list opens its sheet; the row title and the stack open the section', async () => {
  const user = userEvent.setup()
  seedProgress([known(kanjiId('一'))])
  renderAt('/progress')
  const row = screen.getByRole('list', { name: 'N5 kanji' })
  await user.click(within(row).getByRole('button', { name: /^一, .*, mastered$/ }))
  expect(await screen.findByRole('dialog')).toHaveTextContent('Mastered')
  await user.click(screen.getByRole('button', { name: 'Close' }))
  expect(within(row).getByRole('link', { name: '74 more in N5 kanji' })).toHaveAttribute('href', '/progress/n5-kanji')
  expect(screen.getByRole('link', { name: 'N5 kanji, 1 of 80 learned' })).toHaveAttribute('href', '/progress/n5-kanji')
})

test('a filter keeps the same rows, only the ones that match, until × brings all back', async () => {
  const user = userEvent.setup()
  seedProgress([learnItem(kanjiId('一'), Date.now())])
  renderAt('/progress')
  await user.click(screen.getByRole('button', { name: /All tiles/ }))
  const sheet = await screen.findByRole('dialog', { name: 'What to show' })
  await user.click(within(within(sheet).getByRole('group', { name: 'Area' })).getByRole('button', { name: /^N5/ }))
  // Nothing changes until Show.
  expect(rows()).toContain('Hiragana, 0 of 104 learned')
  await user.click(within(sheet).getByRole('button', { name: /^Show \d+ tiles$/ }))
  expect(rows()).toEqual(['N5 kanji, 1 of 80 learned', expect.stringMatching(/^N5 words, /)])
  expect(screen.getByRole('button', { name: /^Progress, showing N5\. Change what to show$/ })).toHaveTextContent('N5')
  await user.click(screen.getByRole('button', { name: 'Clear filter, show all tiles' }))
  expect(rows()).toContain('Hiragana, 0 of 104 learned')
})

test('several filters are counted, and a choice with nothing in it is greyed out', async () => {
  const user = userEvent.setup()
  seedProgress([learnItem(kanjiId('一'), Date.now()), known(kanjiId('日'))])
  renderAt('/progress?progress=learning')
  expect(rows()).toEqual(['N5 kanji, 2 of 80 learned', expect.stringMatching(/^N5 words, /)])
  await user.click(screen.getByRole('button', { name: /^Progress, showing Learning\. / }))
  const sheet = await screen.findByRole('dialog', { name: 'What to show' })
  const area = within(sheet).getByRole('group', { name: 'Area' })
  expect(within(area).getByRole('button', { name: /^Kana/ })).toBeDisabled()
  await user.click(within(area).getByRole('button', { name: /^N5/ }))
  await user.click(within(within(sheet).getByRole('group', { name: 'Progress' })).getByRole('button', { name: /^Mastered/ }))
  await user.click(within(sheet).getByRole('button', { name: /^Show/ }))
  expect(screen.getByRole('button', { name: /^Progress, showing / })).toHaveTextContent('3 filters')
  expect(screen.getAllByText('N5: learning or mastered')[0]).toBeInTheDocument()
})

test('a section page shows every tile in it, and a tile opens a sheet about it', async () => {
  const user = userEvent.setup()
  seedProgress([known(kanjiId('日')), learnItem(kanjiId('一'), Date.now())])
  renderAt('/progress/n5-kanji')
  expect(screen.getByRole('heading', { level: 1, name: 'N5 kanji' })).toBeInTheDocument()
  const grid = screen.getByRole('list', { name: 'N5 kanji' })
  expect(within(grid).getAllByRole('button')).toHaveLength(80)
  expect(within(grid).getByRole('button', { name: /^一, .*, learning$/ })).toBeInTheDocument()
  await user.click(within(grid).getByRole('button', { name: /^日, .*, mastered$/ }))
  const sheet = await screen.findByRole('dialog', { name: new RegExp(`^${course.kanji.find((k) => k.char === '日')!.meaning.slice(0, 3)}`, 'i') })
  expect(within(sheet).getByText('Mastered')).toBeInTheDocument()
  expect(within(sheet).getByText('Readings')).toBeInTheDocument()
  await user.click(within(sheet).getByRole('button', { name: 'Close' }))
  // Kanji and words each have an explainer.
  await user.click(screen.getByRole('button', { name: 'What are kanji?' }))
  expect(within(await screen.findByRole('dialog', { name: 'Kanji' })).getByText(/Single characters that carry a meaning/)).toBeInTheDocument()
})

test('kana go one sound per row: a, ka, sa, then the voiced and combined ones', () => {
  seedProgress([learnItem('kana:あ', Date.now())])
  renderAt('/progress/hiragana')
  const basic = screen.getByRole('list', { name: 'Hiragana basic' })
  expect(within(basic).getByRole('button', { name: 'あ, a, learning' })).toBeInTheDocument()
  expect(within(basic).getAllByRole('button')).toHaveLength(46)
  expect(within(screen.getByRole('list', { name: 'Hiragana voiced' })).getAllByRole('button')).toHaveLength(25)
  expect(within(screen.getByRole('list', { name: 'Hiragana combined' })).getAllByRole('button')).toHaveLength(33)
})

test('patterns passed in a placement test show as mastered, and the sheet says so', async () => {
  const user = userEvent.setup()
  seedProgress([placeItem('grammar:n5-desu', Date.now())])
  renderAt('/progress/n5-grammar')
  const grid = screen.getByRole('list', { name: 'N5 grammar' })
  const tile = within(grid)
    .getAllByRole('button')
    .find((t) => t.getAttribute('aria-label')?.endsWith('mastered'))!
  expect(tile.querySelector('.bg-mastered')).not.toBeNull()
  await user.click(tile)
  expect(await screen.findByText('You knew it in a level check. You’ll still see it in a review sometimes.')).toBeInTheDocument()
})

test('the sheet steps through the section: ‹ and ›, the arrow keys and a swipe', async () => {
  const user = userEvent.setup()
  renderAt('/progress/n5-kanji')
  const grid = screen.getByRole('list', { name: 'N5 kanji' })
  const first = course.kanji.find((k) => k.level === 'N5')!
  await user.click(within(grid).getAllByRole('button')[0])
  let sheet = await screen.findByRole('dialog')
  expect(within(sheet).getByText('1 / 80')).toBeInTheDocument()
  expect(within(sheet).getByRole('button', { name: 'Previous' })).toBeDisabled()
  await user.click(within(sheet).getByRole('button', { name: 'Next' }))
  expect(within(sheet).getByText('2 / 80')).toBeInTheDocument()
  expect(within(sheet).queryByRole('heading', { name: new RegExp(first.meaning.slice(0, 4), 'i') })).toBeNull()
  await user.keyboard('{ArrowLeft}')
  expect(within(sheet).getByText('1 / 80')).toBeInTheDocument()
  await user.keyboard('{ArrowRight}{ArrowRight}')
  expect(within(sheet).getByText('3 / 80')).toBeInTheDocument()
  // A swipe to the left steps on; a short one doesn’t.
  const body = within(sheet).getByText('3 / 80').closest('.touch-pan-y')!
  fireEvent.pointerDown(body, { clientX: 300, clientY: 100, pointerType: 'touch' })
  fireEvent.pointerMove(body, { clientX: 200, clientY: 104, pointerType: 'touch' })
  fireEvent.pointerUp(body, { clientX: 180, clientY: 104, pointerType: 'touch' })
  sheet = screen.getByRole('dialog')
  expect(within(sheet).getByText('4 / 80')).toBeInTheDocument()
})

test('the sheet steps to the end of a row and no further', async () => {
  const user = userEvent.setup()
  renderAt('/progress/hiragana')
  const combined = screen.getByRole('list', { name: 'Hiragana combined' })
  const last = within(combined).getAllByRole('button').at(-1)!
  await user.click(last)
  const sheet = await screen.findByRole('dialog')
  expect(within(sheet).getByText('104 / 104')).toBeInTheDocument()
  expect(within(sheet).getByRole('button', { name: 'Next' })).toBeDisabled()
})

test('words carry a reading over each kanji; single kanji tiles carry none', async () => {
  const user = userEvent.setup()
  renderAt('/progress/n5-words')
  const grid = screen.getByRole('list', { name: 'N5 words' })
  const student = within(grid).getByRole('button', { name: /^学生, / })
  expect([...student.querySelectorAll('rt')].map((r) => r.textContent)).toEqual(['がくせい'])
  await user.click(student)
  const sheet = await screen.findByRole('dialog')
  expect([...within(sheet).getByText('Made from').parentElement!.querySelectorAll('rt')]).toHaveLength(0)
  expect(sheet.querySelectorAll('rt').length).toBeGreaterThan(0)
  renderAt('/progress/n5-kanji')
  const kanji = screen.getAllByRole('list', { name: 'N5 kanji', hidden: true })[0]
  expect(kanji.querySelectorAll('rt')).toHaveLength(0)
})
