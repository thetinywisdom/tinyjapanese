import type { Highlight } from '@/content/types'
import { cn } from '@/lib/utils'

/** A Japanese word with the part being asked about marked. */
export function Highlighted({ word, highlight, className }: { word: string; highlight: Highlight | null; className?: string }) {
  const chars = [...word]
  if (!highlight) return <span lang="ja" className={cn('font-jp', className)}>{word}</span>
  return (
    <span lang="ja" className={cn('font-jp', className)}>
      {chars.slice(0, highlight.start).join('')}
      <mark className="rounded-t-md border-b-[3px] border-primary bg-primary/18 px-0.5 text-inherit">
        {chars.slice(highlight.start, highlight.end).join('')}
      </mark>
      {chars.slice(highlight.end).join('')}
    </span>
  )
}
