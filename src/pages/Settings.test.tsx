import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProgressProvider } from '@/lib/progress/useProgress'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import Settings from './Settings'

function renderSettings(storage: Storage = localStorage) {
  return render(
    <ProgressProvider storage={storage}>
      <Settings />
    </ProgressProvider>,
  )
}

beforeEach(() => localStorage.clear())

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
  expect(await screen.findByText("This file isn't a Tiny Japanese backup.")).toBeInTheDocument()
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(saved)
})

test('a good backup asks before replacing progress', async () => {
  renderSettings()
  const backup = { app: 'tinyjapanese', version: 1, exportedAt: 1, progress: { ...emptyProgress(), updatedAt: 7 } }
  await userEvent.upload(screen.getByLabelText('Restore from a file'), new File([JSON.stringify(backup)], 'b.json'))
  expect(await screen.findByRole('alertdialog', { name: 'Replace your current progress with this backup?' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Replace progress' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).updatedAt).toBeGreaterThanOrEqual(7)
  expect(await screen.findByText('Progress restored.')).toBeInTheDocument()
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
  expect(screen.getByText("Progress can't be saved in this browser")).toBeInTheDocument()
})

test('changing the theme saves it', async () => {
  renderSettings()
  await userEvent.click(screen.getByRole('radio', { name: 'Light' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.theme).toBe('light')
})

test('the practice history switch is not there outside the preview', () => {
  renderSettings()
  expect(screen.queryByRole('button', { name: 'Fill in practice history' })).not.toBeInTheDocument()
})

test('in the preview, the switch fills in practice history so a review is ready', async () => {
  render(
    <ProgressProvider storage={localStorage}>
      <Settings preview />
    </ProgressProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Fill in practice history' }))
  expect(Object.keys(JSON.parse(localStorage.getItem(STORAGE_KEY)!).items)).toHaveLength(10)
  expect(screen.getByText('Practice history filled in. Open Review to see a kanji become well known.')).toBeInTheDocument()
})
