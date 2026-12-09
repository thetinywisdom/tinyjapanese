import { render, screen, within } from '@testing-library/react'
import { toast } from 'sonner'
import { MemoryRouter } from 'react-router'
import userEvent from '@testing-library/user-event'
import { ProgressProvider } from '@/lib/progress/useProgress'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import Settings from './Settings'

function renderSettings(storage: Storage = localStorage) {
  return render(
    <ProgressProvider storage={storage}>
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    </ProgressProvider>,
  )
}

vi.mock('sonner', () => ({ toast: vi.fn() }))

beforeEach(() => {
  localStorage.clear()
  vi.mocked(toast).mockClear()
})

test('offers backup and restore', () => {
  renderSettings()
  expect(screen.getByRole('button', { name: 'Back up progress' })).toBeInTheDocument()
  expect(screen.getByLabelText('Restore from a file')).toBeInTheDocument()
})

test('a bad backup file shows the reason and leaves progress unchanged', async () => {
  const saved = { ...emptyProgress(), updatedAt: 42 }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  renderSettings()
  const file = new File(['not a backup'], 'backup.json', { type: 'application/json' })
  await userEvent.upload(screen.getByLabelText('Restore from a file'), file)
  expect(await screen.findByText("This file isn’t a Komichi backup.")).toBeInTheDocument()
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(saved)
})

test('a good backup asks before replacing progress', async () => {
  renderSettings()
  const backup = { app: 'tinyjapanese', version: 1, exportedAt: 1, progress: { ...emptyProgress(), updatedAt: 7 } }
  await userEvent.upload(screen.getByLabelText('Restore from a file'), new File([JSON.stringify(backup)], 'b.json'))
  const sheet = await screen.findByRole('alertdialog', { name: 'Replace your progress with this backup?' })
  // Both sides, so you can tell which progress you keep.
  expect(within(sheet).getByText('This device')).toBeInTheDocument()
  expect(within(sheet).getByText(/^Backup, /)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Replace progress' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).updatedAt).toBeGreaterThanOrEqual(7)
  expect(screen.queryByText(/undo/i)).not.toBeInTheDocument()
})

test('a restore can be undone, bringing back the progress it replaced', async () => {
  const saved = { ...emptyProgress(), items: { 'kana:あ': { id: 'kana:あ', learnedAt: 1, dueAt: 2, intervalDays: 1, streak: 1, lapses: 0, lastReviewedAt: null } }, updatedAt: 42 }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  renderSettings()
  const backup = { app: 'tinyjapanese', version: 1, exportedAt: 1, progress: { ...emptyProgress(), updatedAt: 7 } }
  await userEvent.upload(screen.getByLabelText('Restore from a file'), new File([JSON.stringify(backup)], 'b.json'))
  await screen.findByRole('alertdialog')
  await userEvent.click(screen.getByRole('button', { name: 'Replace progress' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).items).toEqual({})
  const [message, options] = vi.mocked(toast).mock.calls[0] as [string, { action: { label: string; onClick: () => void } }]
  expect(message).toBe('Progress restored')
  expect(options.action.label).toBe('Undo')
  options.action.onClick()
  expect(Object.keys(JSON.parse(localStorage.getItem(STORAGE_KEY)!).items)).toEqual(['kana:あ'])
})

test('says when progress cannot be saved in this browser', () => {
  const blocked = {
    getItem: () => {
      throw new DOMException('blocked', 'SecurityError')
    },
    setItem: () => {
      throw new DOMException('blocked', 'SecurityError')
    },
  } as unknown as Storage
  renderSettings(blocked)
  expect(screen.getByText("Progress can’t be saved in this browser")).toBeInTheDocument()
})

test('changing the appearance saves it', async () => {
  renderSettings()
  const group = screen.getByRole('radiogroup', { name: 'Appearance' })
  await userEvent.click(within(group).getByRole('radio', { name: 'Dark' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.theme).toBe('dark')
})

test('the theme is a colour: Ai, Midori or Kin, Ai first', async () => {
  renderSettings()
  const group = screen.getByRole('radiogroup', { name: 'Theme' })
  const radios = within(group).getAllByRole('radio')
  expect(radios).toHaveLength(3)
  expect(within(group).getByRole('radio', { name: /Ai/ })).toBeChecked()
  await userEvent.click(within(group).getByRole('radio', { name: /Kin/ }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.color).toBe('kin')
})

test('each level test shows its result, or Not checked yet', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...emptyProgress(), settings: { ...emptyProgress().settings, placement: { kana: 'N5' } } }))
  renderSettings()
  const group = screen.getByRole('region', { name: 'Find your level' })
  expect(within(group).getByRole('link', { name: /Kana and kanji\s*N5/ })).toHaveAttribute('href', '/placement')
  expect(within(group).getByRole('link', { name: /Verb forms\s*Not checked yet/ })).toHaveAttribute('href', '/placement/verbs')
  expect(within(group).getByRole('link', { name: /Grammar\s*Not checked yet/ })).toHaveAttribute('href', '/placement/grammar')
})

test('the practice history switch is not there outside the preview', () => {
  renderSettings()
  expect(screen.queryByRole('button', { name: 'Fill in practice history' })).not.toBeInTheDocument()
})

test('in the preview, the switch fills in practice history so a review is ready', async () => {
  render(
    <ProgressProvider storage={localStorage}>
      <MemoryRouter>
        <Settings preview />
      </MemoryRouter>
    </ProgressProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Fill in practice history' }))
  expect(Object.keys(JSON.parse(localStorage.getItem(STORAGE_KEY)!).items)).toHaveLength(10)
  expect(screen.getByText('Practice history filled in. Open Review to see a kanji become mastered.')).toBeInTheDocument()
})

test('where lessons start can be changed, and its ⓘ explains the choices', async () => {
  const user = userEvent.setup()
  renderSettings()
  const group = screen.getByRole('radiogroup', { name: 'Where lessons start' })
  await user.click(within(group).getByRole('radio', { name: 'Kana' }))
  expect(JSON.parse(localStorage.getItem('tj.progress')!).settings.startLevel).toBe('kana')
  await user.click(within(group).getByRole('radio', { name: 'N5' }))
  expect(JSON.parse(localStorage.getItem('tj.progress')!).settings.startLevel).toBe('N5')
  await user.click(screen.getByRole('button', { name: 'About where lessons start' }))
  const sheet = screen.getByRole('dialog', { name: 'Where do lessons start?' })
  await user.click(within(sheet).getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('sound is On by default, and Off is saved', async () => {
  renderSettings()
  const group = screen.getByRole('radiogroup', { name: 'Sound' })
  expect(within(group).getByRole('radio', { name: 'On' })).toBeChecked()
  await userEvent.click(within(group).getByRole('radio', { name: 'Off' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.sound).toBe(false)
})
