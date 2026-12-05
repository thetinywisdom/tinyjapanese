import { itemText } from '@/learn/describe'
import type { LessonItem } from '@/learn/lesson'
import { cn } from '@/lib/utils'

/** The items of a lesson as a row of tiles. */
export function ItemRow({ items, className }: { items: LessonItem[]; className?: string }) {
  return (
    <ul lang="ja" className={cn('flex flex-wrap gap-1.5 font-jp', className)}>
      {items.map((i) => (
        <li
          key={i.id}
          className={cn(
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
