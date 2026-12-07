import { itemFurigana, itemText } from '@/learn/describe'
import type { LessonItem } from '@/learn/lesson'
import { cn } from '@/lib/utils'
import { ItemTile } from './ItemTile'

/** When the nth tile starts its entrance: 60ms after the first, each gap a little shorter than the last. */
export function entranceDelay(n: number): number {
  return Math.round((60 * (1 - 0.82 ** n)) / (1 - 0.82))
}

/**
 * The items of a lesson as a row of tiles, drawn like every other tile (design system, Tile): not started is grey
 * dashed, learning fills, mastered is the theme colour. `levelOf` gives each tile its level (0, not started, by default).
 * Words carry furigana; when one does, every tile in the row is tall enough for it, so they line up.
 * `entrance` brings them in one after another, `delay` ms after the row shows.
 */
export function ItemRow({
  items,
  levelOf = () => 0,
  className,
  entrance,
  delay = 0,
  label,
}: {
  items: LessonItem[]
  levelOf?: (item: LessonItem) => number
  className?: string
  entrance?: 'pop' | 'rise'
  delay?: number
  /** What the row holds, for screen readers ("Your next 5 kanji"): the tiles show it, so it isn't written out. */
  label?: string
}) {
  const tall = items.some((i) => itemFurigana(i))
  return (
    <ul aria-label={label} className={cn('flex flex-wrap justify-center gap-2', className)}>
      {items.map((i, n) => {
        const text = itemText(i)
        const square = [...text].length === 1
        return (
          <li
            key={i.id}
            style={entrance && { animationDelay: `${delay + entranceDelay(n)}ms` }}
            className={cn(entrance === 'pop' && 'animate-pop', entrance === 'rise' && 'animate-rise')}
          >
            <ItemTile
              text={text}
              furigana={itemFurigana(i)}
              level={levelOf(i)}
              className={cn(
                'text-xl whitespace-nowrap',
                tall ? 'h-14 leading-9' : 'h-11',
                square ? (tall ? 'w-14' : 'w-11') : 'min-w-11 px-3',
              )}
            />
          </li>
        )
      })}
    </ul>
  )
}
