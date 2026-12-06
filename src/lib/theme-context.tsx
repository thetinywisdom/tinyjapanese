import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { applyTheme, prefersDark, resolveTheme, type ColorTheme, type ThemeChoice } from './theme'

interface ThemeState {
  choice: ThemeChoice
  resolved: 'dark' | 'light'
  setChoice: (choice: ThemeChoice) => void
  color: ColorTheme
  setColor: (color: ColorTheme) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

/** Applies the chosen appearance (following the device when it is "system") and colour theme. */
export function ThemeProvider({
  choice,
  onChoiceChange,
  color = 'ai',
  onColorChange = () => {},
  children,
}: {
  choice: ThemeChoice
  onChoiceChange: (choice: ThemeChoice) => void
  color?: ColorTheme
  onColorChange?: (color: ColorTheme) => void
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

  useEffect(() => applyTheme(choice, color), [choice, color, deviceDark])

  return (
    <ThemeContext.Provider value={{ choice, resolved: resolveTheme(choice, deviceDark), setChoice: onChoiceChange, color, setColor: onColorChange }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeState {
  const state = useContext(ThemeContext)
  if (!state) throw new Error('useTheme needs a ThemeProvider')
  return state
}
