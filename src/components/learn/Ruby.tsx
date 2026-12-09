import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import type { Furigana } from '@/content/types'
import { cn } from '@/lib/utils'

type Piece = [text: string, reading?: string]

/** Splits text into stretches: kana on their own, and runs of neighbouring kanji that have readings. */
function stretches(text: Furigana): Piece[][] {
  const out: Piece[][] = []
  for (const [t, r] of text) {
    const last = out[out.length - 1]
    if (r && last?.[0]?.[1]) last.push([t, r])
    else out.push([r ? [t, r] : [t]])
  }
  return out
}

const join = (run: Piece[]): Piece => [run.map(([t]) => t).join(''), run.map(([, r]) => r).join('')]

/**
 * Neighbouring kanji with readings become one piece: 学[がく]生[せい] → 学生[がくせい]. Used where a reading wider than
 * its kanji would otherwise push the kanji apart.
 */
export function joinRuns(text: Furigana): Furigana {
  return stretches(text).map((s) => (s[0][1] ? join(s) : s[0]))
}

/**
 * Groups a run of kanji so every reading sits over its own kanji wherever it fits (鼻[び] 科[か]). Only where a reading
 * is wider than its kanji does it share the room of its neighbours, as one centered reading, so no kanji is pushed
 * apart. `base` is the kanji’s size and `rt` the reading’s, in px.
 */
export function groupRun(run: Piece[], base: number, rt: number): Piece[] {
  const fits = (g: Piece[]) =>
    g.reduce((n, [, r]) => n + [...(r ?? '')].length, 0) * rt <= g.reduce((n, [t]) => n + [...t].length, 0) * base
  // The most groups that each fit, so as many readings as possible keep to their own kanji. Runs are a few kanji long.
  const best: (Piece[][] | null)[] = [[]]
  for (let i = 1; i <= run.length; i++) {
    best[i] = null
    for (let j = 0; j < i; j++) {
      const before = best[j]
      const g = run.slice(j, i)
      if (before && fits(g) && (!best[i] || before.length + 1 > best[i]!.length)) best[i] = [...before, g]
    }
  }
  const groups = best[run.length] ?? [run]
  return groups.map((g) => (g.length === 1 ? g[0] : join(g)))
}

/**
 * About how wide furigana text lays out, in px: each kanji group as wide as its kanji or its reading, whichever is
 * wider, grouped as `Run` groups them. `base` is the text's size and `rt` the reading's.
 */
export function rubyWidth(text: Furigana, base: number, rt: number): number {
  const len = (t = '') => [...t].length
  const piece = ([t, r]: Piece) => Math.max(len(t) * base, len(r) * rt)
  return stretches(text).reduce((w, s) => w + (s[0][1] ? groupRun(s, base, rt).reduce((n, p) => n + piece(p), 0) : len(s[0][0]) * base), 0)
}

const RubyPiece = ({ text, reading }: { text: string; reading: string }) => (
  <ruby>
    {text}
    <rp>(</rp>
    <rt>{reading}</rt>
    <rp>)</rp>
  </ruby>
)

/** A run of kanji: measured once laid out, so each reading can sit over its own kanji when there is room. */
function Run({ run }: { run: Piece[] }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [pieces, setPieces] = useState<Piece[]>(() => [join(run)])
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const base = parseFloat(getComputedStyle(el).fontSize)
    const rt = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.75
    if (!(base > 0 && rt > 0)) return
    const next = groupRun(run, base, rt)
    setPieces((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
  }, [run])
  return (
    <span ref={ref}>
      {pieces.map(([t, r], i) => (
        <RubyPiece key={i} text={t} reading={r!} />
      ))}
    </span>
  )
}

/** Pieces of Japanese text, each kanji with its reading over it. */
export function Pieces({ text }: { text: Furigana }) {
  return stretches(text).map((s, i) =>
    !s[0][1] ? (
      <Fragment key={i}>{s[0][0]}</Fragment>
    ) : s.length === 1 ? (
      <RubyPiece key={i} text={s[0][0]} reading={s[0][1]} />
    ) : (
      <Run key={i} run={s} />
    ),
  )
}

/** Japanese text with furigana over its kanji. */
export function Ruby({ text, className }: { text: Furigana; className?: string }) {
  return (
    <span lang="ja" className={cn('font-jp', className)}>
      <Pieces text={text} />
    </span>
  )
}
