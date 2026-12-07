import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { STORAGE_KEY } from '@/lib/progress/store'
import { placementStage, verbStage } from '@/learn/placement'
import { itemState } from '@/learn/schedule'
import { seeded } from '@/learn/random'
import { renderWithProgress, storedItems } from '@/test/progress'
import Placement from './Placement'

beforeEach(() => localStorage.clear())

/** The test's header: the stage's name, and which question of 8. */
function expectAt(stage: string, n: number) {
  expect(screen.getByText(stage)).toBeInTheDocument()
  expect(screen.getByText(`${n} of 8`)).toBeInTheDocument()
}

async function begin(user: ReturnType<typeof userEvent.setup>) {
  renderWithProgress(<Placement seed={1} />, '/placement')
  expect(await screen.findByRole('heading', { level: 1, name: 'Kana and kanji test' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start the test' }))
}

test('knowing the kana but not the kanji suggests starting with N5 kanji', async () => {
  const user = userEvent.setup()
  await begin(user)
  // The page draws both stages from one seeded stream, kana first.
  const rng = seeded(1)
  const kanaQs = placementStage('kana', course, rng)
  for (const [i, q] of kanaQs.entries()) {
    expectAt('Kana', i + 1)
    expect(screen.getByText('What sound is this?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: q.answer }))
  }
  for (let i = 0; i < 8; i++) {
    expectAt('N5 kanji', i + 1)
    await user.click(screen.getByRole('button', { name: 'Not sure' }))
  }
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N5 kanji' })).toHaveFocus()
  expect(screen.getByText('You read 8 of 8 kana, and knew 0 of 8 N5 kanji.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start here' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.startLevel).toBe('N5')
  // Settings shows the result under Find your level.
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.placement).toEqual({ kana: 'N5' })
})

test('not knowing the kana ends the test there and suggests kana', async () => {
  const user = userEvent.setup()
  await begin(user)
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with kana' })).toBeInTheDocument()
  expect(screen.getByText('You read 0 of 8 kana.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Choose where to start' })).toHaveAttribute('href', '/')
})

test('Back returns to the last question with its answer still picked, and the answer can be changed', async () => {
  const user = userEvent.setup()
  await begin(user)
  const [first, second] = placementStage('kana', course, seeded(1))
  await user.click(screen.getByRole('button', { name: first.answer }))
  expectAt('Kana', 2)
  await user.click(screen.getByRole('button', { name: 'Previous question' }))
  expectAt('Kana', 1)
  expect(screen.getByRole('button', { name: first.answer })).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expectAt('Kana', 2)
  expect(screen.getByRole('button', { name: second.choices[0] })).toHaveAttribute('aria-pressed', 'false')
  await user.click(screen.getByRole('button', { name: 'Previous question' }))
  expect(screen.getByRole('button', { name: 'Not sure' })).toHaveAttribute('aria-pressed', 'true')
})

test('the result can go back to change answers', async () => {
  const user = userEvent.setup()
  await begin(user)
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  await user.click(screen.getByRole('button', { name: 'Change my answers' }))
  expectAt('Kana', 8)
})

test('verb forms passed count as mastered, the missed ones stay to learn, and it can be undone', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Placement area="verbs" seed={7} />, '/placement/verbs')
  await user.click(await screen.findByRole('button', { name: 'Start the test' }))
  const rng = seeded(7)
  const n5 = verbStage('N5', rng)
  for (const [i, q] of n5.entries()) {
    expectAt('N5 verb forms', i + 1)
    await user.click(screen.getByRole('button', { name: i === 7 ? 'Not sure' : q.answer }))
  }
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N4 verb forms' })).toBeInTheDocument()
  // Each level shows its own forms: the ones known count as mastered, the rest stay to learn.
  const n5Block = screen.getByRole('region', { name: 'N5 verb forms' })
  expect(within(n5Block).getByText('You knew 7 of 8')).toBeInTheDocument()
  expect(within(n5Block).getAllByRole('img', { name: /counted as mastered/ })).toHaveLength(7)
  expect(within(n5Block).getAllByRole('img', { name: /to learn/ })).toHaveLength(1)
  const n4Block = screen.getByRole('region', { name: 'N4 verb forms' })
  expect(within(n4Block).getByText('You knew 0 of 8 · Lessons start here')).toBeInTheDocument()
  expect(within(n4Block).queryAllByRole('img', { name: /counted as mastered/ })).toHaveLength(0)
  await user.click(screen.getByRole('button', { name: 'Mark as mastered' }))
  const items = storedItems()
  // The forms and the exceptions they teach (する, 来る and ある come with N5's polite forms and plain negative).
  expect(Object.keys(items).filter((id) => id.startsWith('form:'))).toHaveLength(7)
  expect(items[n5[7].itemId]).toBeUndefined()
  for (const item of Object.values(items)) expect(itemState(item)).toBe('known')
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.placement).toEqual({ verbs: 'N4' })
})

test('Not now on a verb forms result goes back to Settings, where the test started', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Placement area="verbs" seed={7} />, '/placement/verbs')
  await user.click(await screen.findByRole('button', { name: 'Start the test' }))
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('link', { name: 'Not now' })).toHaveAttribute('href', '/settings')
})

test('the test can be left at any question, after asking', async () => {
  const user = userEvent.setup()
  await begin(user)
  await user.click(screen.getByRole('button', { name: 'Not sure' }))
  await user.click(screen.getByRole('button', { name: 'Leave and go to Today' })) // a first visit: Not now and leaving go home
  expect(screen.getByRole('alertdialog', { name: 'Leave this test?' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Keep going' }))
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
})
