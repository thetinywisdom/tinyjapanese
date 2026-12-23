import { KANA, NAME } from './logo-nobimichi'

/**
 * The logo of Dec 24 (the second set), in the Brand Designer's measures: px at a 16 px stone,
 * from the top left of the outline, which holds the stones with their white edges and the name.
 */
const AT = 16
const OUTLINE = { width: 178.1351, height: 38.6397 }
/** Each stone's middle, back to front, and how far it turns around it. */
const STONES = [
  { x: 10.3487, y: 12.437, turn: -6 },
  { x: 27.7487, y: 10.237, turn: 4 },
  { x: 23.3487, y: 28.237, turn: 7 },
  { x: 40.1487, y: 25.037, turn: -5 },
]
/** The box of the name's drawing. */
const NAME_BOX = { left: 58.5306, top: 6.6303, width: 119.617, height: 43.9814 }
const EDGE = 2

const n = (value: number) => `${Math.round(value * 100) / 100}px`

/** The logo as HTML, for the static pages and the app: four turned stones, ち in front, then the name. `size` is one stone's side. */
export function logo(size: number): string {
  const k = size / AT
  const stones = STONES.map(
    ({ x, y, turn }, i) =>
      `<span class="kstone k${i}" style="left:${n(x * k - size / 2)};top:${n(y * k - size / 2)};width:${n(size)};height:${n(size)};rotate:${turn}deg"><svg viewBox="${KANA[i].viewBox}" fill="currentColor"><path d="${KANA[i].d}"/></svg></span>`,
  ).join('')
  const name = `<svg viewBox="${NAME.viewBox}" style="left:${n(NAME_BOX.left * k)};top:${n(NAME_BOX.top * k)};width:${n(NAME_BOX.width * k)};height:${n(NAME_BOX.height * k)}" fill="currentColor"><path d="${NAME.d}"/></svg>`
  return `<span class="klogo" style="width:${n(OUTLINE.width * k)};height:${n(OUTLINE.height * k)};--edge:${n(EDGE * k)}" role="img" aria-label="Nobimichi">${stones}${name}</span>`
}
