import type { ReactNode } from 'react'
import { BrowserRouter, MemoryRouter } from 'react-router'

export const isPreview = import.meta.env.VITE_PREVIEW === '1'

export function AppRouter({ children }: { children: ReactNode }) {
  if (isPreview) {
    // Previews run inside a viewer frame with no real path; a plain #name in
    // the link picks the page, e.g. …#design opens /design.
    const start = location.hash.length > 1 ? `/${location.hash.slice(1)}` : '/'
    return <MemoryRouter initialEntries={[start]}>{children}</MemoryRouter>
  }
  return <BrowserRouter basename="/tinyjapanese/">{children}</BrowserRouter>
}
