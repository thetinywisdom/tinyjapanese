import { useSyncExternalStore } from 'react'

/** The same width as in layout.css: below it the page is one column. */
const QUERY = '(max-width: 899px)'

export function useIsPhone(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const query = matchMedia(QUERY)
      query.addEventListener('change', changed)
      return () => query.removeEventListener('change', changed)
    },
    () => matchMedia(QUERY).matches,
  )
}
