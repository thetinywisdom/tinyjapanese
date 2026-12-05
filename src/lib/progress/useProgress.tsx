import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { loadProgress, saveProgress } from './store'
import type { LoadStatus, Progress } from './types'

interface ProgressState {
  progress: Progress
  /** Applies a change, stamps updatedAt and saves. */
  update: (fn: (p: Progress) => Progress) => void
  /** False once the browser has refused to store progress. */
  saved: boolean
  status: LoadStatus
}

const ProgressContext = createContext<ProgressState | null>(null)

export function ProgressProvider({ storage, children }: { storage?: Storage; children: ReactNode }) {
  const [initial] = useState(() => (storage ? loadProgress(storage) : loadProgress()))
  const [progress, setProgress] = useState(initial.progress)
  // Unreadable data with no copy kept stays untouched: changes live in this tab only.
  const canSave = initial.status !== 'unavailable' && initial.status !== 'corrupt-unkept' && initial.status !== 'newer'
  const [saved, setSaved] = useState(canSave)

  const update = useCallback(
    (fn: (p: Progress) => Progress) => {
      setProgress((current) => {
        const next = { ...fn(current), updatedAt: Date.now() }
        if (canSave) setSaved(storage ? saveProgress(next, storage) : saveProgress(next))
        return next
      })
    },
    [storage, canSave],
  )

  const value = useMemo(() => ({ progress, update, saved, status: initial.status }), [progress, update, saved, initial.status])
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressState {
  const state = useContext(ProgressContext)
  if (!state) throw new Error('useProgress needs a ProgressProvider')
  return state
}
