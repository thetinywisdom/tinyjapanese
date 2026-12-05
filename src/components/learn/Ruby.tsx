import { Fragment } from 'react'
import type { Furigana } from '@/content/types'
import { cn } from '@/lib/utils'

/** Pieces of Japanese text, each kanji piece with its reading over it. */
export function Pieces({ text }: { text: Furigana }) {
  return text.map(([t, r], i) =>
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
