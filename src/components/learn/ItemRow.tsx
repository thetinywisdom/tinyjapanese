import type { Ref } from 'react'
import { itemFurigana, itemText } from '@/learn/describe'
import type { LessonItem } from '@/learn/lesson'
import { cn } from '@/lib/utils'
import { ItemTile } from './ItemTile'
import { rubyWidth } from './Ruby'
import { StackTile } from '@/pages/progress/parts'

/** About how wide an item's tile is, in px, for fitting a row: square for one character, else a pill. Rows with
 * furigana anywhere are taller, and their squares wider to match. */
export function tileWidth(item: LessonItem, tall: boolean): number {
  const n = [...itemText(item)].length
  if (n === 1) return tall ? 56 : 44
  // 20px a character, 24px of padding and 2px of border. A reading wider than its word (十分, じゅうぶん) widens the
  // tile: readings are 12px a character.
  const f = itemFurigana(item)
  return 26 + Math.max(20 * n, f ? rubyWidth(f, 20, 12) : 0)
}

/**
 * How many of `items` fit in one row of `width` px, keeping room for a +N stack when some are left over.
 * At least one always shows.
 */
export function fitRow(items: LessonItem[], width: number, gap = 8): number {
  if (!width) return Math.min(items.length, 6)
  // A few px to spare, so rounding in the real tiles never pushes the stack onto a second line.
  width -= 4
  const tall = items.some((i) => itemFurigana(i))
  const stack = (tall ? 56 : 44) + gap
  let used = 0
  for (let n = 0; n < items.length; n++) {
    const w = tileWidth(items[n], tall) + (n ? gap : 0)
    const room = n < items.length - 1 ? stack : 0
    if (used + w + room > width) return Math.max(1, n)
    used += w
  }
  return items.length
}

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
  more = 0,
  rowRef,
}: {
  items: LessonItem[]
  /** How many more there are than shown: drawn as the grey +N stack at the end (design system, Tile). */
  more?: number
  rowRef?: Ref<HTMLUListElement>
  levelOf?: (item: LessonItem) => number
  className?: string
  entrance?: 'pop' | 'rise'
  delay?: number
  /** What the row holds, for screen readers ("Your next 5 kanji"): the tiles show it, so it isn’t written out. */
  label?: string
}) {
  const tall = items.some((i) => itemFurigana(i))
  return (
    <ul ref={rowRef} aria-label={label} className={cn('flex flex-wrap justify-center gap-2', className)}>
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
      {more > 0 && (
        <li aria-label={`and ${more} more`} className={cn('shrink-0', tall ? 'size-14' : 'size-11')}>
          <StackTile more={more} />
        </li>
      )}
    </ul>
  )
}
