/** How a screen of "Find your level" comes in, as in the app: set down, or only faded in where the words change. Times in ms. */
const GAP = 60
const LAST = 600
const FADE = 120
/** The design system's --motion-quick: a landing for people who asked for less motion. */
const CALM_FADE = 160
/** The stones walk to their new places, also when their size changes. */
const WALK = { duration: 250, easing: 'cubic-bezier(.2,0,0,1)' }

export type Entrance =
  /** From the opening on a computer: all parts together. */
  | 'open'
  /** A new step, the page after a step, the result: the parts in turn, from the top. */
  | 'page'
  /** The card with the answer, then Next. */
  | 'answer'
  /** In step 3 the card stays: only the readings and the meaning are new. */
  | 'meaning'
  | 'nextWord'
  /** The title was gone while the stone hopped. The word is already on its stone. */
  | 'nextWordAfterHop'
  | 'nextQuestion'
  /** The sign-up: the question about the phone, its parts in turn as on a page. */
  | 'whichPhone'
  | 'thanks'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const fade = (el: Element, duration = FADE, delay = 0) => el.animate([{ opacity: 0 }, {}], { duration, delay, fill: 'backwards' })
const ink = (el: Element) => el.animate([{ color: 'transparent' }, {}], { duration: FADE })

/** The build shortens 630ms to .63s, so the unit counts. */
const inMs = (time: string) => (parseFloat(time) || 0) * (time.endsWith('ms') ? 1 : 1000)

function land(el: Element, delay: number) {
  if (calm()) return fade(el, CALM_FADE, delay)
  const style = getComputedStyle(el)
  const token = (name: string) => style.getPropertyValue(name).trim()
  const spring = (name: string) => ({ duration: inMs(token(`--spring-${name}-time`)), easing: token(`--spring-${name}`) || 'ease-out' })
  const wait = { delay, fill: 'backwards' } as const
  fade(el, FADE, delay)
  el.animate([{ translate: '0 -12px', scale: '1.04' }, {}], { ...wait, ...spring('settle') })
  if (!el.matches('.card, .answer, .blk')) return
  if (style.transform !== 'none') el.animate([{ transform: 'rotate(0deg)' }, {}], { ...wait, ...spring('tilt') })
  el.animate([{ boxShadow: 'var(--shadow-sticker-lift)' }, {}], { ...wait, duration: 300, easing: token('--curve-out') || 'ease-out' })
}

export function enter(screen: Element | null, how: Entrance) {
  if (!screen?.animate) return
  const each = (what: string, move: (el: Element, n: number) => void) => screen.querySelectorAll(what).forEach(move)
  switch (how) {
    case 'open':
    case 'page':
      return each('.qh, .res, .mid > .en, .card, .answer, .blk, .brow3, .under > .btn, .under > .txtbtn, .under > .btn2, .says', (el, n) => land(el, how === 'open' ? 0 : Math.min(n * GAP, LAST)))
    case 'answer':
      each('.card', (el) => land(el, 0))
      return each('.under > .btn', (el) => land(el, GAP))
    case 'meaning':
      each('.card .en, .card rt', (el) => void fade(el))
      return each('.under > .btn', (el) => land(el, 0))
    case 'nextWord':
      return each('.stone .ask, .answer', (el) => void ink(el))
    case 'nextWordAfterHop':
      each('.answer', (el) => void ink(el))
      return each('.qh', (el) => void fade(el))
    case 'whichPhone':
      return each('.step2 :is(.ask2, .answer, .btn)', (el, n) => land(el, n * GAP))
    case 'thanks':
      return each('.joined', (el) => land(el, 0))
    case 'nextQuestion':
      return each('.qh, .mid > .en, .card > *, .blk, .answer, .under', (el) => void fade(el))
  }
}

export type Place = { x: number; y: number; width: number }

/** Where the stones are on the page, without any movement they're in. */
export function places(row: Element | null): Place[] {
  return [...(row?.querySelectorAll<HTMLElement>('.stone') ?? [])].map((stone) => {
    let x = 0
    let y = 0
    for (let el: HTMLElement | null = stone; el; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft
      y += el.offsetTop
    }
    return { x, y, width: stone.offsetWidth }
  })
}

/** The stones go from where they were to where they are now. Added to a lift they may still be in. */
export function walk(row: Element | null, before: Place[]) {
  if (!row?.animate || calm()) return
  const stones = row.querySelectorAll('.stone')
  places(row).forEach((now, n) => {
    const was = before[n]
    if (!was?.width || !now.width || Math.abs(was.x - now.x) + Math.abs(was.y - now.y) + Math.abs(was.width - now.width) < 1) return
    stones[n].animate([{ translate: `${was.x - now.x}px ${was.y - now.y}px` }, { translate: '0px 0px' }], { ...WALK, composite: 'add' })
    if (was.width !== now.width) stones[n].animate([{ scale: String(was.width / now.width) }, { scale: '1' }], WALK)
  })
}
