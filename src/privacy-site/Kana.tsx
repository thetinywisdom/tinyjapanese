import { Fragment, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { placeAll, type Placed } from './kana'
import './kana.css'

/**
 * Japanese with a reading over each kanji. Words are split with "|": a line only breaks between
 * words, so a word and its readings never come apart.
 *
 * The readings are drawn by CSS from data-r (see kana.css), so they aren't part of the page's
 * text: copying gives the sentence without readings, a translator reads whole sentences, and a
 * screen reader reads each word once.
 */
export function Kana({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => watch(ref.current), [children])
  const placed = placeAll(children)
  const words: Placed[][] = []
  for (const p of placed) (words[p.word] ??= []).push(p)
  return (
    <span ref={ref}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="whitespace-nowrap">
            {w.map((p, j) =>
              p.reading ? (
                <ruby key={j} className="kr" data-s={p.start || undefined} data-e={p.end || undefined}>
                  {p.text}
                  <rt data-r={p.reading} />
                </ruby>
              ) : (
                <Fragment key={j}>{p.text}</Fragment>
              ),
            )}
          </span>
          {i < words.length - 1 && <wbr />}
        </Fragment>
      ))}
    </span>
  )
}

/** The rubies on the page whose readings may reach over their neighbours. */
const shown = new Set<HTMLElement>()
let queued = false

/** Fits one text's readings now, and again whenever the page's width or fonts change. */
function watch(el: HTMLElement | null) {
  // Measuring needs a real layout (not the test runner's).
  if (!el || typeof ResizeObserver === 'undefined' || !document.createRange().getBoundingClientRect) return
  shown.add(el)
  fit(el)
  if (shown.size === 1) {
    new ResizeObserver(refit).observe(document.documentElement)
    document.fonts?.ready.then(refit)
  }
  return () => void shown.delete(el)
}

function refit() {
  if (queued) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    shown.forEach(fit)
  })
}

/**
 * Sets how far each reading reaches over its neighbours. Browsers already let a reading hang a little
 * past its ruby box (Chrome does), so this measures on screen how far it hangs now and corrects that
 * to what the rule allows: up to the most placeAll gives where the neighbour is kana or an empty half
 * of a mark, and nothing over anything else. At the start or end of a line it reaches nowhere, so a
 * reading never runs past the edge.
 */
function fit(root: HTMLElement) {
  const rubies = [...root.querySelectorAll<HTMLElement>('ruby.kr')]
  for (const r of rubies) r.style.marginInline = ''
  const hang = rubies.map((r) => {
    const style = getComputedStyle(r)
    const em = parseFloat(style.fontSize)
    const box = r.getBoundingClientRect()
    const t = r.querySelector('rt')!.getBoundingClientRect()
    // The kanji's own width, from the font (the browser reports the kanji as wide as the whole ruby).
    const kanji = textWidth(r.firstChild!.textContent ?? '', style)
    // The reading is centred over its kanji. Chrome can let it hang over one side only, so the kanji
    // isn't always centred in the ruby box: find it from the reading's centre.
    const mid = (t.left + t.right) / 2
    // How far the reading reaches past its kanji on each side (the most it may reach), and how far
    // past the ruby box (already over a neighbour).
    const s = mid - kanji / 2 - t.left
    const e = t.right - (mid + kanji / 2)
    return { r, em, s: box.left - t.left, e: t.right - box.right, sMax: Math.max(0, s), eMax: Math.max(0, e) }
  })
  const set = (allowStart: (r: HTMLElement) => boolean, allowEnd: (r: HTMLElement) => boolean) => {
    for (const { r, em, s, e, sMax, eMax } of hang) {
      const ws = allowStart(r) ? Math.min(sMax, Number(r.dataset.s ?? 0) * em) : 0
      const we = allowEnd(r) ? Math.min(eMax, Number(r.dataset.e ?? 0) * em) : 0
      // A margin of (how far it hangs now − how far it may) pulls a neighbour under the reading, or pushes it clear.
      const ms = s - ws
      const me = e - we
      r.style.marginInlineStart = Math.abs(ms) > 0.5 ? `${ms}px` : ''
      r.style.marginInlineEnd = Math.abs(me) > 0.5 ? `${me}px` : ''
    }
  }
  set(
    () => true,
    () => true,
  )
  // Then a reading at a line's start or end reaches nowhere past it. Pulling readings back can move a
  // word onto the next line, so this repeats until the lines stay as they are (a few rounds at most).
  const baseTop = (r: HTMLElement) => {
    const base = document.createRange()
    base.selectNodeContents(r.firstChild!)
    return base.getBoundingClientRect().top
  }
  let edges = ''
  for (let round = 0; round < 4; round++) {
    const at = (side: -1 | 1) => (r: HTMLElement) => {
      const n = neighbour(r, side)
      return !!n && Math.abs(n.top - baseTop(r)) <= 2
    }
    const now = hang.map(({ r }) => `${+at(-1)(r)}${+at(1)(r)}`).join('')
    if (now === edges) break
    edges = now
    set(at(-1), at(1))
  }
}

let measure: CanvasRenderingContext2D | null = null

/** How wide a text is drawn in a given style, in px. */
function textWidth(text: string, style: CSSStyleDeclaration): number {
  measure ??= document.createElement('canvas').getContext('2d')
  if (!measure) return 0
  measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  return measure.measureText(text).width
}

/** Where the character just before (-1) or after (1) a ruby sits on screen, if it's in the same text. */
function neighbour(r: HTMLElement, side: -1 | 1): DOMRect | null {
  const walker = document.createTreeWalker(r.closest('span:not(.whitespace-nowrap)') ?? r.parentElement!, NodeFilter.SHOW_TEXT)
  let last: Text | null = null
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    if (r.contains(n)) {
      if (side === -1) return last ? charRect(last, last.length - 1) : null
      for (let m = walker.nextNode() as Text | null; m; m = walker.nextNode() as Text | null) if (m.length) return charRect(m, 0)
      return null
    }
    if (n.length) last = n
  }
  return null
}

function charRect(t: Text, i: number): DOMRect {
  const range = document.createRange()
  range.setStart(t, i)
  range.setEnd(t, i + 1)
  return range.getBoundingClientRect()
}

/**
 * A short Japanese link with one reading over its kanji, starting where the kanji start and reaching
 * on over the kana after them (外部送信について). The reading is drawn by CSS (kana.css), so the link’s
 * text stays plain. One drawn underline runs under the whole word.
 */
export function LeadKana({ kanji, reading, rest, rt }: { kanji: string; reading: string; rest: string; rt: number }) {
  return (
    <span className="kl" data-r={reading} style={{ '--kl-rt': `${rt}px` } as CSSProperties}>
      <span className="ku">
        {kanji}
        {rest}
      </span>
    </span>
  )
}
