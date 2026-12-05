import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { applyTheme, prefersDark, resolveTheme, type ThemeChoice } from './theme'

interface ThemeState {
  choice: ThemeChoice
  resolved: 'dark' | 'light'
  setChoice: (choice: ThemeChoice) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

/** Applies the chosen theme and follows the device when the choice is "system". */
export function ThemeProvider({
  choice,
  onChoiceChange,
  children,
}: {
  choice: ThemeChoice
  onChoiceChange: (choice: ThemeChoice) => void
  children: ReactNode
}) {
  const [deviceDark, setDeviceDark] = useState(prefersDark)

  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const query = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setDeviceDark(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => applyTheme(choice), [choice, deviceDark])

  return (
    <ThemeContext.Provider value={{ choice, resolved: resolveTheme(choice, deviceDark), setChoice: onChoiceChange }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeState {
  const state = useContext(ThemeContext)
  if (!state) throw new Error('useTheme needs a ThemeProvider')
  return state
}
