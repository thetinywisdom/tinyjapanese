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

/** The colours a theme sets (index.css). A tile that is about to hop keeps the old ones until it lands. */
const THEME_VARS = [
  '--background', '--foreground', '--card', '--card-foreground', '--popover', '--popover-foreground', '--primary',
  '--primary-foreground', '--secondary', '--secondary-foreground', '--muted', '--muted-foreground', '--accent',
  '--accent-foreground', '--border', '--input', '--ring', '--correct', '--incorrect', '--mastered', '--on-mastered',
  '--mastered-edge', '--learning', '--learning-fill', '--stack', '--glass',
]

/** How a change of theme moves (design system, Motion: "Theme change"). */
export const THEME_MOTION = {
  /** The page glides to its new colours. */
  glide: 420,
  /** Each tile on screen hops; it lands in the new colours. */
  hop: 340,
  /** It changes colour at the top of the hop, out of sight of the eye. */
  apex: 136,
  /** The first gap between tiles; each next gap is a little shorter, so the row reads as a wave, not a queue. */
  gap: 34,
  shrink: 0.88,
  /** Only the first tiles keep their own beat; the rest hop with the last of them. */
  beats: 24,
}

/** The pieces that hop: every tile and the brand dot carry data-hop. Those on screen, in reading order. */
function visiblePieces(): HTMLElement[] {
  const h = window.innerHeight, w = window.innerWidth
  return [...document.querySelectorAll<HTMLElement>('[data-hop]')]
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.bottom > 0 && r.top < h && r.right > 0 && r.left < w)
    .sort((a, b) => Math.round(a.r.top / 8) - Math.round(b.r.top / 8) || a.r.left - b.r.left)
    .map(({ el }) => el)
}

/** The change still moving, so a second change can end it first instead of piling on. */
let current: { timers: number[]; animations: Animation[]; pinned: HTMLElement[]; end: () => void } | null = null

function finishCurrent(): void {
  if (!current) return
  const c = current
  current = null
  c.timers.forEach(clearTimeout)
  c.animations.forEach((a) => a.cancel())
  c.end()
}

function unpin(el: HTMLElement): void {
  for (const v of THEME_VARS) el.style.removeProperty(v)
  el.style.removeProperty('color')
}

/**
 * Sets the dark class and the colour theme (data-theme) on <html>. A change moves the same way for a new theme
 * and for Light or Dark: the page glides to its new colours while each tile on screen hops and lands in its
 * new look, one after another in reading order. With reduced motion the page only glides.
 */
export function applyTheme(choice: ThemeChoice, color: ColorTheme = 'ai'): void {
  const root = document.documentElement
  const dark = resolveTheme(choice, prefersDark()) === 'dark'
  const swap = () => {
    root.classList.toggle('dark', dark)
    root.dataset.theme = color
  }
  const changes = root.classList.contains('dark') !== dark || (root.dataset.theme ?? 'ai') !== color
  finishCurrent()
  if (!changes) return swap()
  if (typeof root.animate !== 'function' || typeof window.getComputedStyle !== 'function') return swap()

  const M = THEME_MOTION
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const pieces = calm ? [] : visiblePieces()

  // Tiles keep their old colours (and their text colour, which they inherit) until each one lands.
  const old = getComputedStyle(root)
  const values = THEME_VARS.map((v) => [v, old.getPropertyValue(v)] as const)
  const colors = pieces.map((el) => getComputedStyle(el).color)
  pieces.forEach((el, i) => {
    for (const [v, value] of values) if (value) el.style.setProperty(v, value)
    el.style.color = colors[i]
    el.classList.add('tj-hop-pin')
  })

  root.classList.add('tj-theme-glide')
  swap()

  const state: NonNullable<typeof current> = {
    timers: [],
    animations: [],
    pinned: pieces,
    end: () => {
      state.pinned.forEach((el) => {
        unpin(el)
        el.classList.remove('tj-hop-pin')
      })
      root.classList.remove('tj-theme-glide')
    },
  }
  current = state

  let at = 0, gap = M.gap, last = 0
  pieces.forEach((el, i) => {
    const start = at
    if (i < M.beats - 1) {
      at += gap
      gap *= M.shrink
    }
    last = start
    const lift = Math.min(10, Math.max(4, el.offsetHeight * 0.22))
    state.timers.push(
      window.setTimeout(() => {
        state.animations.push(
          el.animate(
            [
              { transform: 'translateY(0)', easing: 'cubic-bezier(.3,0,.5,1)' },
              { transform: `translateY(-${lift}px)`, offset: 0.4, easing: 'cubic-bezier(.5,0,.75,1)' },
              { transform: 'translateY(0) scale(1.06,.92)', offset: 0.78 },
              { transform: 'translateY(0) scale(1)' },
            ],
            { duration: M.hop },
          ),
        )
      }, start),
      window.setTimeout(() => unpin(el), start + M.apex),
    )
  })

  state.timers.push(
    window.setTimeout(() => {
      if (current === state) current = null
      state.end()
    }, Math.max(M.glide, pieces.length ? last + M.hop : 0) + 20),
  )
}
