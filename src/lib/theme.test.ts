import { afterEach, describe, expect, test, vi } from 'vitest'
import { applyTheme, resolveTheme, THEME_MOTION } from './theme'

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


describe('a change of theme', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  function setUp() {
    vi.useFakeTimers()
    const animate = vi.fn(() => ({ cancel: vi.fn() }))
    Object.defineProperty(Element.prototype, 'animate', { value: animate, configurable: true, writable: true })
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
    document.documentElement.style.setProperty('--mastered', '#415cb2')
    const tile = document.createElement('span')
    tile.dataset.hop = ''
    tile.getBoundingClientRect = () => ({ top: 10, bottom: 54, left: 10, right: 54, width: 44, height: 44, x: 10, y: 10, toJSON() {} })
    document.body.appendChild(tile)
    return { tile, animate }
  }

  test('each tile on screen keeps its old colours, hops, and lands in the new theme', () => {
    applyTheme('light', 'ai')
    const { tile, animate } = setUp()
    applyTheme('light', 'kin')
    expect(document.documentElement.dataset.theme).toBe('kin')
    expect(document.documentElement.classList.contains('tj-theme-glide')).toBe(true)
    expect(tile.style.getPropertyValue('--mastered')).toBe('#415cb2')
    vi.advanceTimersByTime(0)
    expect(animate).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(THEME_MOTION.apex)
    expect(tile.style.getPropertyValue('--mastered')).toBe('')
    vi.advanceTimersByTime(1000)
    expect(tile.classList.contains('tj-hop-pin')).toBe(false)
    expect(document.documentElement.classList.contains('tj-theme-glide')).toBe(false)
  })

  test('a second change mid-hop ends the first one before starting', () => {
    applyTheme('light', 'ai')
    const { tile } = setUp()
    applyTheme('light', 'kin')
    applyTheme('dark', 'midori')
    expect(document.documentElement.dataset.theme).toBe('midori')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    vi.advanceTimersByTime(1000)
    expect(tile.getAttribute('style') ?? '').toBe('')
    expect(document.documentElement.classList.contains('tj-theme-glide')).toBe(false)
  })
})
