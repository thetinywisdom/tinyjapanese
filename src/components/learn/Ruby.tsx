import { Fragment } from 'react'
import type { Furigana } from '@/content/types'
import { cn } from '@/lib/utils'

/**
 * Neighbouring kanji with readings become one piece: 学[がく]生[せい] → 学生[がくせい]. Each reading still sits over
 * its kanji, but a reading wider than its kanji runs on over the next one instead of pushing the kanji apart.
 */
export function joinRuns(text: Furigana): Furigana {
  const out: Furigana = []
  for (const [t, r] of text) {
    const last = out[out.length - 1]
    if (r && last?.[1]) out[out.length - 1] = [last[0] + t, last[1] + r]
    else out.push(r ? [t, r] : [t])
  }
  return out
}

/** Pieces of Japanese text, each run of kanji with its reading over it. */
export function Pieces({ text }: { text: Furigana }) {
  return joinRuns(text).map(([t, r], i) =>
    r ? (
      <ruby key={i}>
        {t}
        <rp>(</rp>
        <rt>{r}</rt>
        <rp>)</rp>
      </ruby>
    ) : (
      <Fragment key={i}>{t}</Fragment>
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
