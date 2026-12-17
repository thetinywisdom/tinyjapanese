/**
 * A level turns gold: the app's own hop, on the spot. The stone goes up, turns once around, lands and is gold.
 * The numbers are the design system's (motion.hop and motion.finished). Times in ms.
 */
const HOP = { height: 30, flight: 380, bounce: 10, bounceTime: 160, squash: 0.05, wide: 0.03, squashTime: 170, end: 740 }
/** The white turns to gold around the landing. */
const INK = { lead: 70, tail: 50 }
/** The other stones lift a little, nearest first. */
const GIVE = { height: 6.3, time: 200, stagger: 35 }
/** One light over the gold. It starts this long before the hop ends. */
const SHINE = { lead: 250, time: 1000 }
/** Less motion: no hop, only the white that fades to gold. */
const CALM = 240
/** Step 1 goes on by itself this long after the start. The stone has landed; its bounce and its light go on while the row moves. */
const REST = 200
const REST_CALM = 300
/** Until then the words of the question are quiet, and they're gone when the next ones come. */
const WORDS = { opacity: 0.25, fade: 120, out: 100 }
/** The stone of the next level turns white. */
const NEXT = { delay: HOP.flight + 80, time: 200 }

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** From the start of the hop to the next question of step 1. */
export const hopTime = () => (calm() ? CALM + REST_CALM : HOP.flight + REST)

const between01 = (v: number) => Math.max(0, Math.min(1, v))
const arc = (u: number) => 4 * u * (1 - u)
const ease = (u: number) => u * u * (3 - 2 * u)

function flight(size: number): Keyframe[] {
  const steps = Math.round(HOP.end / 14)
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * HOP.end
    const up = between01(t / HOP.flight)
    const again = (t - HOP.flight) / HOP.bounceTime
    const y = again > 0 && again < 1 ? -HOP.bounce * arc(again) : -HOP.height * arc(up)
    let wide = 1
    let tall = 1
    // Pressed flat on both landings, the second time half as much.
    for (const [landing, much] of [[HOP.flight, 1], [HOP.flight + HOP.bounceTime, 0.5]]) {
      const press = (t - landing) / HOP.squashTime
      if (press <= 0 || press >= 1) continue
      tall -= HOP.squash * much * arc(press)
      wide += HOP.wide * much * arc(press)
    }
    return {
      offset: i / steps,
      // It turns around its middle and is pressed flat on its lower edge.
      translate: `0 ${(y + ((1 - tall) * size) / 2).toFixed(2)}px`,
      rotate: `${(t >= HOP.flight ? -360 : -3 * (1 - up) - 360 * ease(up)).toFixed(2)}deg`,
      scale: `${wide.toFixed(3)} ${tall.toFixed(3)}`,
    }
  })
}

const play = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => el.animate(frames, { easing: 'linear', fill: 'backwards', ...options })

/** Step 1 only: the words go quiet until the next ones come. The check on the right answer stays as it is. */
function goQuiet(quiz: Element, ink: string) {
  const duration = hopTime()
  const quiet = (style: (opacity: number) => Keyframe): Keyframe[] => [
    style(1),
    { ...style(WORDS.opacity), offset: WORDS.fade / duration },
    { ...style(WORDS.opacity), offset: 1 - WORDS.out / duration },
    style(0),
  ]
  for (const title of quiz.querySelectorAll('.qh')) play(title, quiet((opacity) => ({ opacity })), { duration, fill: 'forwards' })
  for (const answer of quiz.querySelectorAll('.answer')) {
    play(answer, quiet((o) => ({ color: `color-mix(in srgb, ${ink} ${o * 100}%, transparent)` })), { duration, fill: 'forwards' })
  }
}

/** Step 1: when the next level's stone turns white, from the start of the hop. */
export const readyTime = () => (calm() ? 0 : NEXT.delay)

/** The next level's stone turns white, with its first word on it. It's the asked stone already, so this plays from how it looked before. */
export function getReady(row: Element | null, level: number) {
  const tile = row?.querySelectorAll('.stone')[level]?.querySelector<HTMLElement>('.pt')
  if (!tile?.animate) return
  // The colour's own transition would win over this.
  tile.style.transition = 'none'
  const still = calm()
  const from: Keyframe = { backgroundColor: 'color-mix(in srgb, var(--color-sticker-surface) 35%, transparent)', color: 'transparent', boxShadow: '0 0 0 #0000' }
  play(tile, [still ? from : { ...from, rotate: '0deg' }, {}], { duration: still ? CALM : NEXT.time }).onfinish = () => (tile.style.transition = '')
}

/**
 * Plays it on the stone of this level. The stone is already gold underneath, so a browser that can't play it loses nothing.
 * `goesOn`: the next question comes by itself.
 */
export function hop(row: Element | null, level: number, goesOn: boolean) {
  const stones = [...(row?.querySelectorAll<HTMLElement>('.stone') ?? [])]
  const tile = stones[level]?.querySelector<HTMLElement>('.pt')
  // Low windows hide the row in steps 2 and 3.
  if (!tile || !tile.getClientRects().length || !tile.animate) return
  const { color, boxShadow, textShadow } = getComputedStyle(tile)
  const quiz = tile.closest('.quiz')
  const ink = getComputedStyle(tile).getPropertyValue('--color-ink').trim() || '#15151a'
  if (goesOn && quiz) goQuiet(quiz, ink)

  if (calm()) {
    play(tile, [{ opacity: 1 }, { opacity: 0 }], { duration: CALM, pseudoElement: '::before' })
    play(tile, [{ color: ink }, { color }], { duration: CALM })
    return
  }
  const stone = stones[level]
  stone.style.zIndex = '3'
  play(tile, flight(tile.offsetHeight), { duration: HOP.end }).onfinish = () => (stone.style.zIndex = '')
  const from = (HOP.flight - INK.lead) / HOP.end
  const to = (HOP.flight + INK.tail) / HOP.end
  const change = (a: Keyframe, b: Keyframe) => [{ ...a, offset: 0 }, { ...a, offset: from }, { ...b, offset: to }, { ...b, offset: 1 }]
  play(tile, change({ opacity: 1 }, { opacity: 0 }), { duration: HOP.end, pseudoElement: '::before' })
  // In the air it has the white card's shadow, on ::before.
  play(tile, change({ color: ink, boxShadow: 'none', textShadow: 'none' }, { color, boxShadow, textShadow }), { duration: HOP.end })
  play(tile, [{ backgroundPosition: '100% 0, 0 0, 0 0' }, { backgroundPosition: '0% 0, 0 0, 0 0' }], { duration: SHINE.time, delay: HOP.end - SHINE.lead })
  stones.forEach((other, n) => {
    const away = Math.abs(n - level)
    if (!away) return
    const lift = [0, 0.25, 0.5, 0.75, 1].map((u) => ({ translate: `0 ${(-GIVE.height * arc(u)).toFixed(2)}px` }))
    play(other, lift, { duration: GIVE.time, delay: HOP.flight + GIVE.stagger * (away - 1) })
  })
}
