import { render, screen } from '@testing-library/react'
import { STORAGE_KEY } from '@/lib/progress/store'
import { ProgressProvider } from '@/lib/progress/useProgress'
import { ProgressNotice } from './ProgressNotice'

beforeEach(() => localStorage.clear())

test('progress saved by a newer version asks for a reload, not "can\'t be saved"', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, items: {}, settings: {}, updatedAt: 1 }))
  render(
    <ProgressProvider storage={localStorage}>
      <ProgressNotice />
    </ProgressProvider>,
  )
  expect(screen.getByText('Your progress is from a newer version')).toBeInTheDocument()
  expect(screen.getByText(/Reload this page/)).toBeInTheDocument()
  expect(screen.queryByText("Progress can't be saved in this browser")).not.toBeInTheDocument()
})
