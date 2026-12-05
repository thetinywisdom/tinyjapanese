import { itemText } from '@/learn/describe'
import type { LessonItem } from '@/learn/lesson'
import { cn } from '@/lib/utils'

/** When the nth tile starts its entrance: 60ms after the first, each gap a little shorter than the last. */
export function entranceDelay(n: number): number {
  return Math.round((60 * (1 - 0.82 ** n)) / (1 - 0.82))
}

/** The items of a lesson as a row of tiles. `entrance` brings them in one after another, `delay` ms after it shows. */
export function ItemRow({
  items,
  className,
  entrance,
  delay = 0,
}: {
  items: LessonItem[]
  className?: string
  entrance?: 'pop' | 'rise'
  delay?: number
}) {
  return (
    <ul lang="ja" className={cn('flex flex-wrap justify-center gap-1.5 font-jp', className)}>
      {items.map((i, n) => (
        <li
          key={i.id}
          style={entrance && { animationDelay: `${delay + entranceDelay(n)}ms` }}
          className={cn(
            entrance === 'pop' && 'animate-pop',
            entrance === 'rise' && 'animate-rise',
            'flex min-w-11 items-center justify-center rounded-xl bg-secondary py-1.5 text-[30px] leading-tight whitespace-nowrap',
            i.kind === 'kanji' ? 'max-w-20 flex-1 px-2' : 'flex-[1_0_auto] px-3',
          )}
        >
          {itemText(i)}
        </li>
      ))}
    </ul>
  )
}
