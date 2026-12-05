import type { ReactNode } from 'react'
import { BrowserRouter, MemoryRouter } from 'react-router'

export const isPreview = import.meta.env.VITE_PREVIEW === '1'

export function AppRouter({ children }: { children: ReactNode }) {
  if (isPreview) return <MemoryRouter>{children}</MemoryRouter>
  return <BrowserRouter basename="/tinyjapanese">{children}</BrowserRouter>
}
