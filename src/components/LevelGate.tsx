import type { ReactNode } from 'react'
import { needsAllLevels, useAllLevels } from '@/content/levels'
import { useProgress } from '@/lib/progress/useProgress'

/**
 * Shows the page once the levels it needs are loaded: at once for a learner still in N5, after a
 * moment for one past it (from the service worker's cache, after the first visit). `always` loads
 * them for pages that show every level.
 */
export function LevelGate({ children, always = false }: { children: ReactNode; always?: boolean }) {
  const { progress } = useProgress()
  const needed = always || needsAllLevels(progress)
  const ready = useAllLevels(needed)
  if (needed && !ready) return null
  return children
}
