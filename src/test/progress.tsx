import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { ProgressProvider } from '@/lib/progress/useProgress'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import type { ItemProgress, Progress } from '@/lib/progress/types'

/** Puts a progress document with these items into localStorage. */
export function seedProgress(items: ItemProgress[]): Progress {
  const p = { ...emptyProgress(), items: Object.fromEntries(items.map((i) => [i.id, i])) }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  return p
}

export function storedItems(): Record<string, ItemProgress> {
  return (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{"items":{}}') as Progress).items
}

/** Renders a page with the app's progress provider over localStorage. */
export function renderWithProgress(ui: ReactNode, path = '/') {
  return render(
    <ProgressProvider storage={localStorage}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </ProgressProvider>,
  )
}
