import type { CSSProperties } from 'react'
import type { Furigana } from '@/content/types'
import { FILL_LEVELS } from '@/learn/schedule'
import { cn } from '@/lib/utils'
import { Pieces } from './Ruby'

/** What each tile looks like, by how well the item is known. */
export const TILE_STATES = {
  new: { label: 'not started', tile: 'border border-dashed border-muted-foreground text-muted-foreground' },
  learning: { label: 'learning', tile: 'bg-secondary' },
  known: { label: 'mastered', tile: 'bg-mastered text-on-mastered shadow-[inset_0_0_0_1px_var(--mastered-edge)]' },
} as const

const stateOf = (level: number) => (level === 0 ? 'new' : level >= FILL_LEVELS ? 'known' : 'learning')

/** A learning tile fills from the bottom, a fifth per step; a well-known one is solid instead. */
function Fill({ level, className, style }: { level: number; className?: string; style?: CSSProperties }) {
  if (level === 0 || level >= FILL_LEVELS) return null
  return (
    <span
      aria-hidden="true"
      data-fill
      className={cn('absolute inset-x-0 bottom-0 bg-learning-fill', className)}
      style={{ height: `${(level / FILL_LEVELS) * 100}%`, ...style }}
    />
  )
}

type Effect =
  /** A new item, seen for the first time: the dashed tile fills in to level 1. */
  | { kind: 'unlock' }
  /** Just became well known: the fill rises from `from` to the top, the tile turns solid, a shine sweeps across. */
  | { kind: 'master'; from: number; delay?: number }

/**
 * One item as a tile, drawn the same everywhere: the Progress grid, the teach card, the end of a review.
 * `label` makes it an image with that name; without one the text inside is read as it is.
 * `furigana` puts a reading over each kanji of a word; a single kanji’s tile has none.
 */
export function ItemTile({
  text,
  level,
  effect,
  label,
  furigana,
  className,
}: {
  text: string
  furigana?: Furigana
  level: number
  effect?: Effect
  label?: string
  className?: string
}) {
  const base = cn('relative flex items-center justify-center overflow-hidden rounded-xl font-jp', className)
  const a11y = label ? { role: 'img', 'aria-label': label } : {}

  if (effect?.kind === 'unlock') {
    return (
      <span lang="ja" data-effect="unlock" className={base} {...a11y}>
        <span aria-hidden="true" className="absolute inset-0 animate-unlock-dash rounded-[inherit] border-2 border-dashed border-muted-foreground" />
        <span aria-hidden="true" className="absolute inset-0 animate-unlock-bg rounded-[inherit] bg-secondary" />
        <Fill level={level} className="origin-bottom animate-unlock-fill" />
        <span className="relative animate-unlock-ink">{text}</span>
      </span>
    )
  }

  if (effect?.kind === 'master') {
    return (
      <span
        lang="ja"
        data-effect="master"
        className={cn(base, TILE_STATES.known.tile, 'animate-master-pop')}
        style={{ '--d': `${effect.delay ?? 0}ms` } as CSSProperties}
        {...a11y}
      >
        {/* The learning tile it was, on top until the fill reaches the top. */}
        <span aria-hidden="true" className="absolute inset-0 animate-master-cover bg-secondary">
          <span
            className="absolute inset-0 origin-bottom animate-master-fill bg-learning-fill"
            style={{ '--from': effect.from / FILL_LEVELS } as CSSProperties}
          />
        </span>
        <span className="relative animate-master-ink">{text}</span>
        <span
          aria-hidden="true"
          className="absolute -inset-[30%] animate-master-shine bg-[linear-gradient(105deg,transparent_42%,rgb(255_255_255/0.55)_50%,transparent_58%)]"
        />
      </span>
    )
  }

  return (
    // data-hop: it hops into the new colours when the theme changes (theme.ts).
    <span lang="ja" data-hop="" className={cn(base, TILE_STATES[stateOf(level)].tile)} {...a11y}>
      <Fill level={level} />
      <span className="relative">{furigana ? <Pieces text={furigana} /> : text}</span>
    </span>
  )
}
