export type ThemeChoice = 'dark' | 'light' | 'system'

/** The colour theme: Ai (indigo, the default), Midori (green) or Kin (gold). Its colour means progress. */
export type ColorTheme = 'ai' | 'midori' | 'kin'
export const COLOR_THEMES: ColorTheme[] = ['ai', 'midori', 'kin']

export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'dark' | 'light' {
  if (choice === 'system') return prefersDark ? 'dark' : 'light'
  return choice
}

export function prefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
}

/**
 * Sets the dark class and the colour theme (data-theme) on <html>. Transitions are switched off for one frame so
 * every colour changes at once instead of animating. Where the browser can, a
 * change of theme cross-fades the whole page instead of snapping.
 */
export function applyTheme(choice: ThemeChoice, color: ColorTheme = 'ai'): void {
  const root = document.documentElement
  const dark = resolveTheme(choice, prefersDark()) === 'dark'
  const swap = () => {
    const style = document.createElement('style')
    style.textContent = '*,*::before,*::after{transition:none!important}'
    document.head.appendChild(style)
    root.classList.toggle('dark', dark)
    root.dataset.theme = color
    void getComputedStyle(root).opacity // force a style flush before restoring transitions
    requestAnimationFrame(() => style.remove())
  }
  const changes = root.classList.contains('dark') !== dark || (root.dataset.theme ?? 'ai') !== color
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (changes && !calm && typeof document.startViewTransition === 'function') {
    root.classList.add('tj-theme-fade')
    document.startViewTransition(swap).finished.finally(() => root.classList.remove('tj-theme-fade'))
  } else swap()
}
