import { applyTheme, readSavedTheme, resolveTheme } from './theme'

test('resolves the theme choice', () => {
  expect(resolveTheme('system', true)).toBe('dark')
  expect(resolveTheme('system', false)).toBe('light')
  expect(resolveTheme('light', true)).toBe('light')
  expect(resolveTheme('dark', false)).toBe('dark')
})

test('applyTheme toggles the dark class on the root element', () => {
  applyTheme('dark')
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  applyTheme('light')
  expect(document.documentElement.classList.contains('dark')).toBe(false)
})

test('reads the saved theme choice, defaulting to dark', () => {
  localStorage.removeItem('tj.progress')
  expect(readSavedTheme()).toBe('dark')
  localStorage.setItem('tj.progress', JSON.stringify({ settings: { theme: 'light' } }))
  expect(readSavedTheme()).toBe('light')
  localStorage.setItem('tj.progress', '{broken')
  expect(readSavedTheme()).toBe('dark')
  localStorage.removeItem('tj.progress')
})
