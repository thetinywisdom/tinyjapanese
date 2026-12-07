import { useEffect, useRef } from 'react'
import { entranceDelay } from '@/components/learn/ItemRow'
import { ItemTile, TILE_STATES } from '@/components/learn/ItemTile'
import { Pieces } from '@/components/learn/Ruby'
import { Card } from '@/components/ui/card'
import { itemFurigana, itemText } from '@/learn/describe'
import type { LessonItem } from '@/learn/lesson'
import { fillLevel, itemState } from '@/learn/schedule'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { cn } from '@/lib/utils'

/** When the nth tile mastered this round starts: once the screen has settled, then one after another. */
const masterDelay = (n: number) => 300 + entranceDelay(n) * 3

/** The end of a review or practice round: its tiles as they are now, and what it made Mastered. */
export function RoundDone({ items, before, progress }: { items: LessonItem[]; before: ItemProgress[]; progress: Progress }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const results = items.map((item, i) => {
    const was = before[i]
    const after = progress.items[item.id] ?? was
    return { item, after, mastered: itemState(was) !== 'known' && itemState(after) === 'known', from: fillLevel(was) }
  })
  const mastered = results.filter((r) => r.mastered)
  return (
    <Card className="items-center gap-2 rounded-3xl px-5 py-5 text-center">
      <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
        Round done
      </h1>
      <ul aria-label="This round" className="my-1 flex flex-wrap justify-center gap-1.5">
        {results.map(({ item, after, mastered: now, from }) => (
          <li key={item.id}>
            <ItemTile
              text={itemText(item)}
              furigana={itemFurigana(item)}
              level={fillLevel(after)}
              label={`${itemText(item)}, ${TILE_STATES[itemState(after)].label}`}
              // Mastered tiles go one after another, once the screen has settled.
              effect={now ? { kind: 'master', from, delay: masterDelay(mastered.findIndex((m) => m.item === item)) } : undefined}
              className={cn('h-14 text-xl leading-9 whitespace-nowrap', [...itemText(item)].length === 1 ? 'w-14' : 'min-w-14 px-3')}
            />
          </li>
        ))}
      </ul>
      {mastered.length > 0 && (
        // Arrives as the last mastered tile pops, 300ms into its run.
        <p className="animate-rise text-base font-bold" style={{ animationDelay: `${masterDelay(mastered.length - 1) + 300}ms` }}>
          Now mastered:{' '}
          <span lang="ja" className="font-jp text-xl">
            {mastered.map((m, i) => {
              const f = itemFurigana(m.item)
              return (
                <span key={m.item.id}>
                  {i > 0 && ' '}
                  {f ? <Pieces text={f} /> : itemText(m.item)}
                </span>
              )
            })}
          </span>
        </p>
      )}
    </Card>
  )
}
