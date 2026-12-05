import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { STORAGE_KEY } from '@/lib/progress/store'
import { placementStage } from '@/learn/placement'
import { seeded } from '@/learn/random'
import { renderWithProgress } from '@/test/progress'
import Placement from './Placement'

beforeEach(() => localStorage.clear())

async function begin(user: ReturnType<typeof userEvent.setup>) {
  renderWithProgress(<Placement seed={1} />, '/placement')
  expect(await screen.findByRole('heading', { level: 1, name: 'A short test' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start the test' }))
}

test('knowing the kana but not the kanji suggests starting with N5 kanji', async () => {
  const user = userEvent.setup()
  await begin(user)
  // The page draws both stages from one seeded stream, kana first.
  const rng = seeded(1)
  const kanaQs = placementStage('kana', course, rng)
  for (const [i, q] of kanaQs.entries()) {
    expect(screen.getByText(`Kana · ${i + 1} of 8`)).toBeInTheDocument()
    expect(screen.getByText('What sound is this?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: q.answer }))
  }
  for (let i = 0; i < 8; i++) {
    expect(screen.getByText(`N5 kanji · ${i + 1} of 8`)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Not sure' }))
  }
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N5 kanji' })).toHaveFocus()
  expect(screen.getByText('You read 8 of 8 kana, and knew 0 of 8 N5 kanji.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start here' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.startLevel).toBe('N5')
})

test('not knowing the kana ends the test there and suggests kana', async () => {
  const user = userEvent.setup()
  await begin(user)
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with kana' })).toBeInTheDocument()
  expect(screen.getByText('You read 0 of 8 kana.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Choose something else' })).toHaveAttribute('href', '/')
})
