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
            'flex min-w-12 items-center justify-center rounded-xl bg-secondary py-1.5 leading-tight whitespace-nowrap',
            i.kind === 'kanji' ? 'flex-1 px-2 text-[30px]' : 'flex-[1_0_auto] px-3 text-xl',
          )}
        >
          {itemText(i)}
        </li>
      ))}
    </ul>
  )
}
