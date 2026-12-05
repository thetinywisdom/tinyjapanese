export type ThemeChoice = 'dark' | 'light' | 'system'

export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'dark' | 'light' {
  if (choice === 'system') return prefersDark ? 'dark' : 'light'
  return choice
}

export function prefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
}

/**
 * Sets the dark class on <html>. Transitions are switched off for one frame so
 * every colour changes at once instead of animating.
 */
export function applyTheme(choice: ThemeChoice): void {
  const root = document.documentElement
  const style = document.createElement('style')
  style.textContent = '*,*::before,*::after{transition:none!important}'
  document.head.appendChild(style)
  root.classList.toggle('dark', resolveTheme(choice, prefersDark()) === 'dark')
  void getComputedStyle(root).opacity // force a style flush before restoring transitions
  requestAnimationFrame(() => style.remove())
}

/** The theme saved in progress settings, as the inline script in index.html reads it. */
export function readSavedTheme(): ThemeChoice {
  try {
    const theme = JSON.parse(localStorage.getItem('tj.progress') ?? '{}')?.settings?.theme
    return theme === 'light' || theme === 'system' ? theme : 'dark'
  } catch {
    return 'dark'
  }
}
