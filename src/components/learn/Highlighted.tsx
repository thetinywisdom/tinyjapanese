import type { Furigana, Highlight } from '@/content/types'
import { cn } from '@/lib/utils'
import { Pieces } from './Ruby'

/**
 * Splits furigana at the highlight's edges. The part asked about loses its reading
 * until `revealed`, and so does a reading shared with a neighbouring kanji (今日).
 */
function split(furigana: Furigana, { start, end }: Highlight, revealed: boolean): [Furigana, Furigana, Furigana] {
  const out: [Furigana, Furigana, Furigana] = [[], [], []]
  const zone = (i: number) => (i < start ? 0 : i < end ? 1 : 2)
  let at = 0
  for (const [text, reading] of furigana) {
    const chars = [...text]
    const from = zone(at)
    const to = zone(at + chars.length - 1)
    if (from === to && reading && (from !== 1 || revealed)) out[from].push([text, reading])
    else chars.forEach((c, j) => out[zone(at + j)].push([c]))
    at += chars.length
  }
  return out
}

/** A Japanese word with the part being asked about marked, and furigana over the rest when it has some. */
export function Highlighted({
  word,
  highlight,
  furigana,
  revealed = false,
  className,
}: {
  word: string
  highlight: Highlight | null
  furigana?: Furigana
  revealed?: boolean
  className?: string
}) {
  const chars = [...word]
  if (!highlight)
    return (
      <span lang="ja" className={cn('font-jp', className)}>
        {furigana ? <Pieces text={furigana} /> : word}
      </span>
    )
  const [before, asked, after] = furigana
    ? split(furigana, highlight, revealed)
    : ([
        [[chars.slice(0, highlight.start).join('')]],
        [[chars.slice(highlight.start, highlight.end).join('')]],
        [[chars.slice(highlight.end).join('')]],
      ] as [Furigana, Furigana, Furigana])
  return (
    <span lang="ja" className={cn('font-jp', className)}>
      <Pieces text={before} />
      <mark className="rounded-t-md border-b-[3px] border-primary bg-primary/18 px-0.5 text-inherit">
        <Pieces text={asked} />
      </mark>
      <Pieces text={after} />
    </span>
  )
}
