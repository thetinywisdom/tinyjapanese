import { act, render, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ProgressNotice } from '@/components/ProgressNotice'
import { STORAGE_KEY } from './store'
import { ProgressProvider, useProgress } from './useProgress'

function fullStorage(raw: string): Storage {
  const data = new Map([[STORAGE_KEY, raw]])
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    // Full: nothing new can be written, but existing keys could be overwritten.
    setItem: (k, v) => {
      if (!data.has(k)) throw new DOMException('full', 'QuotaExceededError')
      data.set(k, v)
    },
  }
}

test('when damaged data could not be copied, changes are never saved over it', () => {
  const storage = fullStorage('not json at all')
  const wrapper = ({ children }: { children: ReactNode }) => <ProgressProvider storage={storage}>{children}</ProgressProvider>
  const { result } = renderHook(() => useProgress(), { wrapper })
  expect(result.current.status).toBe('corrupt-unkept')
  act(() => result.current.update((p) => ({ ...p, settings: { ...p.settings, theme: 'light' } })))
  expect(result.current.progress.settings.theme).toBe('light')
  expect(storage.getItem(STORAGE_KEY)).toBe('not json at all')
})

test('the notice says the damaged data was left alone, not that a copy was kept', () => {
  render(
    <ProgressProvider storage={fullStorage('not json at all')}>
      <ProgressNotice />
    </ProgressProvider>,
  )
  expect(screen.getByText(/couldn't be read/i)).toBeInTheDocument()
  expect(screen.queryByText(/copy of the old data was kept/i)).not.toBeInTheDocument()
  expect(screen.getByText(/nothing new is saved after you close this tab/i)).toBeInTheDocument()
})
