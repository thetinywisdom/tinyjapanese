import { Info } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ItemTile } from '@/components/learn/ItemTile'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { fillLevel } from '@/learn/schedule'
import { cn } from '@/lib/utils'
import { tally, type State, type Tile } from './sections'

export const STATE_NAME: Record<State, string> = { new: 'Not started', learning: 'Learning', known: 'Mastered' }

/** One item as a tile, sized for its shape. Given `onOpen` it is a button that opens the tile's sheet. */
export function ProgressTile({
  tile,
  shape,
  tall,
  onOpen,
  className,
}: {
  tile: Tile
  shape: 'square' | 'pill'
  /** Room over the text for furigana: every pill of a section that has any is this tall, so they line up. */
  tall?: boolean
  onOpen?: (t: Tile) => void
  className?: string
}) {
  const label = [tile.text, tile.label, STATE_NAME[tile.state].toLowerCase()].filter(Boolean).join(', ')
  const long = [...tile.text].length > 1
  const look = cn(
    shape === 'square'
      ? cn('aspect-square w-full', long ? 'text-xl' : 'text-2xl')
      : // Japanese that carries furigana is set at 20px or more (design system, Typography).
        cn('min-w-11 px-3 whitespace-nowrap', tall ? 'h-14 text-xl leading-9' : 'h-11 text-base'),
    className,
  )
  if (!onOpen) return <ItemTile text={tile.text} furigana={tile.furigana} level={fillLevel(tile.item)} label={label} className={look} />
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => onOpen(tile)}
      className={cn(
        'block rounded-xl outline-none transition-[scale] duration-150 ease-out focus-visible:ring-[3px] focus-visible:ring-ring active:scale-[0.96]',
        shape === 'square' && 'w-full',
      )}
    >
      <ItemTile text={tile.text} furigana={tile.furigana} level={fillLevel(tile.item)} className={look} />
    </button>
  )
}

/** The last tile of a row: a grey stack with how many more there are. Grey, never teal, since teal means mastered. */
export function StackTile({ more, className }: { more: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('relative mt-1.5 mr-1.5 block aspect-square', className)}>
      <span className="absolute inset-0 translate-x-1.5 -translate-y-1.5 rounded-xl bg-border" />
      <span className="absolute inset-0 translate-x-[3px] -translate-y-[3px] rounded-xl bg-[color-mix(in_oklab,var(--muted),var(--border))]" />
      <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-muted text-xs font-bold tabular-nums">
        +{more.toLocaleString()}
      </span>
    </span>
  )
}

/** Mastered, learning and not started, as one bar. */
export function StateBar({ tiles, className }: { tiles: Tile[]; className?: string }) {
  const c = tally(tiles)
  const pct = (n: number) => (c.total ? `${(n / c.total) * 100}%` : '0%')
  return (
    <div aria-hidden="true" className={cn('flex h-2.5 overflow-hidden rounded-full bg-muted', className)}>
      <span className="bg-mastered" style={{ width: pct(c.known) }} />
      <span className="bg-learning" style={{ width: pct(c.learning) }} />
    </div>
  )
}

/** "9 mastered · 85 learning · 1,230 not started", each with a dot drawn like its tile. */
export function StateCounts({ tiles }: { tiles: Tile[] }) {
  const c = tally(tiles)
  const items: [string, number, string][] = [
    ['mastered', c.known, 'bg-mastered'],
    ['learning', c.learning, 'bg-learning'],
    ['not started', c.new, 'border-[1.5px] border-dashed border-muted-foreground'],
  ]
  return (
    <ul aria-label="What the tiles mean" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(([name, n, dot]) => (
        <li key={name} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={cn('size-2 rounded-full', dot)} />
          <span className="tabular-nums">
            {n.toLocaleString()} {name}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The big number: how many of these tiles are learned, with the bar and counts. */
export function Summary({ tiles, scope, size = 'lg' }: { tiles: Tile[]; scope?: string; size?: 'lg' | 'md' }) {
  const c = tally(tiles)
  return (
    <div className={cn('flex flex-col bg-card', size === 'lg' ? 'gap-3 rounded-3xl px-5 py-4' : 'gap-3 rounded-[20px] px-4 py-4')}>
      {scope && <p className="text-xs font-bold text-muted-foreground">{scope}</p>}
      <p className="flex items-baseline gap-2">
        <span className={cn('leading-none font-bold tabular-nums', size === 'lg' ? 'text-4xl' : 'text-[28px]')}>{c.learned.toLocaleString()}</span>
        <span className="text-base text-muted-foreground">of {c.total.toLocaleString()} learned</span>
      </p>
      <StateBar tiles={tiles} />
      <StateCounts tiles={tiles} />
    </div>
  )
}

/**
 * A small ⓘ that opens a sheet explaining a term, the same way the info buttons on the
 * learn cards do: a beginner needs it once, everyone else never.
 */
export function Explain({ label, title, description, children }: { label: string; title: string; description: ReactNode; children?: ReactNode }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          className="relative rounded-full text-muted-foreground after:absolute after:-inset-1.5 hover:bg-transparent hover:text-foreground"
        >
          <Info className="size-[18px]" strokeWidth={2} aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false} className="gap-3 px-6 pt-6 pb-7 text-base leading-relaxed">
        <SheetTitle className="text-2xl">{title}</SheetTitle>
        <SheetDescription className="text-base text-foreground">{description}</SheetDescription>
        {children}
        <SheetClose asChild>
          <Button variant="secondary" className="mt-2 h-13 w-full rounded-full text-base font-bold">
            Close
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}

export const jp = (t: string) => (
  <span lang="ja" className="font-jp">
    {t}
  </span>
)

export const KanjiHelp = () => (
  <Explain
    label="What are kanji?"
    title="Kanji"
    description={
      <>
        Single characters that carry a meaning, like {jp('日')} (sun, day) or {jp('本')} (book, origin).
      </>
    }
  >
    <p>Each kanji has one or more readings, and kanji join together to make words.</p>
  </Explain>
)

export const WordsHelp = () => (
  <Explain
    label="What are words?"
    title="Words"
    description={
      <>
        What kanji build: one or more kanji, often with kana, like {jp('日本')} (Japan) or {jp('食べる')} (to eat).
      </>
    }
  >
    <p>Some you learn on a kanji's card, and they count once that kanji is learned. The rest get lessons of their own.</p>
  </Explain>
)

/** True once `ref` has scrolled up out of view, for a slim bar that takes over from it. */
export function useScrolledPast(ref: RefObject<HTMLElement | null>): boolean {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return past
}

/** The width of an element, kept up to date. */
export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  // Measured before the first paint, so a row sized from it never shows at the wrong length first.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setW(el.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
