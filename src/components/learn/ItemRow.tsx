import { itemText } from '@/learn/describe'
import type { LessonItem } from '@/learn/lesson'
import { cn } from '@/lib/utils'

/** The items of a lesson as a row of tiles. `entrance` brings them in one after another. */
export function ItemRow({ items, className, entrance }: { items: LessonItem[]; className?: string; entrance?: 'pop' | 'rise' }) {
  return (
    <ul lang="ja" className={cn('flex flex-wrap gap-1.5 font-jp', className)}>
      {items.map((i, n) => (
        <li
          key={i.id}
          style={entrance && { animationDelay: `${(entrance === 'pop' ? 60 : 40) * n + (entrance === 'rise' ? 100 : 0)}ms` }}
          className={cn(
            entrance === 'pop' && 'animate-pop',
            entrance === 'rise' && 'animate-rise',
            'flex min-w-12 items-center justify-center rounded-xl bg-secondary py-1.5 text-[30px] leading-tight whitespace-nowrap',
            i.kind === 'kanji' ? 'flex-1 px-2' : 'flex-[1_0_auto] px-3',
          )}
        >
          {itemText(i)}
        </li>
      ))}
    </ul>
  )
}
