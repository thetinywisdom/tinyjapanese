import { Check, ChevronDown, ChevronRight, ListFilter, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Toggle } from '@/components/ui/toggle'
import { useAllLevels } from '@/content/levels'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'
import { ProgressTile, StackTile, Summary, useScrolledPast, useWidth } from './progress/parts'
import { TileSheet } from './progress/TileSheet'
import {
  AREAS,
  countTiles,
  describe,
  dockLabel,
  hasFurigana,
  isFiltered,
  NO_FILTER,
  pageOrder,
  readFilter,
  sections,
  shown,
  STATES,
  tally,
  writeFilter,
  type Area,
  type Filter,
  type Section,
  type State,
  type Tile,
} from './progress/sections'

/** Square rows fill one line and end in a stack for the rest; on a phone that is 6 tiles and the stack. */
const SQUARES = 7
const PILL_GAP = 8
const STACK_ROOM = 44 + 6 + PILL_GAP
// About 15px a character, or 10px a kana of the furigana over it when that is wider.
const pillWidth = (t: Tile) =>
  (t.furigana ?? [[t.text]]).reduce((n, [text, reading]) => n + Math.max([...text].length * 15, reading ? [...reading].length * 10 : 0), 0) + 24 + PILL_GAP

/** The +N stack at the end of a row: it opens the section, like the row's title. */
function StackLink({ section, more, className }: { section: Section; more: number; className?: string }) {
  return (
    <Link
      to={`/progress/${section.id}`}
      aria-label={`${more} more in ${section.title}`}
      className={cn('block rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring', className)}
    >
      <StackTile more={more} />
    </Link>
  )
}

function RowTiles({ section, tiles, onOpen }: { section: Section; tiles: Tile[]; onOpen: (t: Tile) => void }) {
  const [ref, width] = useWidth<HTMLUListElement>()
  if (section.shape === 'square') {
    // As many tiles as fit at about 44px with even 8px gaps: 7 on a phone, more on a wider screen.
    const fit = Math.max(SQUARES, Math.floor(((width || 340) + 8) / (44 + 8)))
    const all = tiles.length <= fit
    const first = all ? tiles : tiles.slice(0, fit - 1)
    return (
      <ul ref={ref} aria-label={section.title} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${fit}, minmax(0, 1fr))` }}>
        {first.map((t) => (
          <li key={t.key}>
            <ProgressTile tile={t} shape="square" onOpen={onOpen} />
          </li>
        ))}
        {!all && (
          <li>
            <StackLink section={section} more={tiles.length - first.length} />
          </li>
        )}
      </ul>
    )
  }
  // As many pills as fit on one line, then the stack; all of them when they fit without it.
  const room = width || 340
  const total = tiles.reduce((n, t) => n + pillWidth(t), 0)
  let used = 0
  let k = 0
  if (total <= room + PILL_GAP) k = tiles.length
  else
    while (k < tiles.length && used + pillWidth(tiles[k]) <= room - STACK_ROOM) {
      used += pillWidth(tiles[k])
      k++
    }
  const first = tiles.slice(0, Math.max(k, 1))
  return (
    <ul ref={ref} aria-label={section.title} className="flex items-center gap-2">
      {first.map((t) => (
        <li key={t.key}>
          <ProgressTile tile={t} shape="pill" tall={hasFurigana(section)} onOpen={onOpen} />
        </li>
      ))}
      {first.length < tiles.length && (
        <li className="ml-auto w-11 shrink-0">
          <StackLink section={section} more={tiles.length - first.length} />
        </li>
      )}
    </ul>
  )
}

/** A section's row: its title and › open its page, each tile opens the tile's sheet. */
function Row({ section, tiles, onOpen }: { section: Section; tiles: Tile[]; onOpen: (t: Tile) => void }) {
  const c = tally(section.tiles)
  return (
    <li className="flex flex-col gap-1 border-b border-border pb-3.5">
      <Link
        to={`/progress/${section.id}`}
        aria-label={`${section.title}, ${c.learned} of ${c.total} learned`}
        className="flex items-center justify-between py-2.5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span className="text-base font-bold">{section.title}</span>
        <span className="flex items-center gap-1 text-[13px] text-muted-foreground tabular-nums">
          {c.learned} / {c.total}
          <ChevronRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
        </span>
      </Link>
      <RowTiles section={section} tiles={tiles} onOpen={onOpen} />
    </li>
  )
}

/** Chips for one group of the filter sheet. Nothing picked means All; All clears the rest. */
function Chips<T extends string>({
  name,
  options,
  picked,
  count,
  onChange,
}: {
  name: string
  options: { value: T; label: string }[]
  picked: T[]
  count: (v: T | null) => number
  onChange: (next: T[]) => void
}) {
  const several = picked.length > 1
  return (
    <div role="group" aria-label={name} className="flex flex-wrap gap-2">
      <Chip label="All" n={count(null)} on={picked.length === 0} onPress={() => onChange([])} />
      {options.map((o) => {
        const on = picked.includes(o.value)
        const n = count(o.value)
        return (
          <Chip
            key={o.value}
            label={o.label}
            n={n}
            on={on}
            tick={on && several}
            disabled={!on && n === 0}
            onPress={() => onChange(on ? picked.filter((p) => p !== o.value) : [...picked, o.value])}
          />
        )
      })}
    </div>
  )
}

function Chip({ label, n, on, tick, disabled, onPress }: { label: string; n: number; on: boolean; tick?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Toggle variant="outline" size="lg" pressed={on} disabled={disabled} onPressedChange={onPress} className="gap-1 px-[15px] font-bold">
      {tick && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
      {label}
      <span className="font-semibold tabular-nums opacity-70">{n.toLocaleString()}</span>
    </Toggle>
  )
}

/** What to show: areas and progress. Nothing changes until Show; closing it any other way keeps the filter as it was. */
function FilterSheet({
  open,
  onOpenChange,
  current,
  all,
  onShow,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  current: Filter
  all: Section[]
  onShow: (f: Filter) => void
}) {
  const [draft, setDraft] = useState<Filter>(current)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(current)
  }
  const n = countTiles(all, draft)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className="max-h-[90dvh] gap-0 px-5 pt-3 pb-6">
        <span aria-hidden="true" className="mx-auto mb-2 h-1 w-9 shrink-0 rounded-full bg-border" />
        <div className="flex min-h-0 flex-col overflow-y-auto">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-[19px]">What to show</SheetTitle>
            <Button variant="ghost" size="sm" disabled={!isFiltered(draft)} onClick={() => setDraft(NO_FILTER)} className="text-muted-foreground">
              Reset
            </Button>
          </div>
          <SheetDescription className="sr-only">Pick areas and progress, then show the tiles.</SheetDescription>
          <h3 className="mt-3.5 mb-2 text-[13px] font-bold text-muted-foreground">Area</h3>
          <Chips<Area>
            name="Area"
            options={AREAS}
            picked={draft.areas}
            count={(a) => countTiles(all, { ...draft, areas: a ? [a] : [] })}
            onChange={(areas) => setDraft({ ...draft, areas })}
          />
          <h3 className="mt-4 mb-2 text-[13px] font-bold text-muted-foreground">Progress</h3>
          <Chips<State>
            name="Progress"
            options={STATES}
            picked={draft.states}
            count={(s) => countTiles(all, { ...draft, states: s ? [s] : [] })}
            onChange={(states) => setDraft({ ...draft, states })}
          />
        </div>
        <Button
          disabled={n === 0}
          onClick={() => onShow(draft)}
          className="mt-5 h-[52px] w-full shrink-0 rounded-full bg-foreground text-base font-extrabold text-background hover:bg-foreground/90"
        >
          Show {n.toLocaleString()} {n === 1 ? 'tile' : 'tiles'}
        </Button>
      </SheetContent>
    </Sheet>
  )
}

/** The floating filter button. With a filter on it names it, with × beside it to go back to all tiles. */
function Dock({ filter, onOpen, onClear }: { filter: Filter; onOpen: () => void; onClear: () => void }) {
  const on = isFiltered(filter)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-20 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center rounded-full border border-border bg-card/85 shadow-[0_8px_24px_rgb(0_0_0/0.18)] backdrop-blur-md">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpen}
          className={cn(
            'flex h-12 items-center gap-2 rounded-full text-[15px] font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
            on ? 'pr-1.5 pl-5' : 'px-5',
          )}
        >
          <ListFilter className="size-[18px]" aria-hidden="true" />
          <span>{dockLabel(filter)}</span>
          {!on && <ChevronDown className="size-4 text-muted-foreground" strokeWidth={2.5} aria-hidden="true" />}
        </button>
        {on && (
          <>
            <span aria-hidden="true" className="mx-0.5 my-2.5 w-px self-stretch bg-border" />
            <button
              type="button"
              aria-label="Clear filter, show all tiles"
              onClick={onClear}
              className="mr-0.5 flex size-11 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <X className="size-4" strokeWidth={2.6} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * How far through kana, each level's kanji and words, verb forms and grammar the learner is.
 * One row per section, the same in every view: a filter only changes which rows and tiles are in it.
 * Shows what is learned, never what is owed.
 */
export default function Progress() {
  const { progress } = useProgress()
  // Every level is shown; N4 and N3 join once they load.
  useAllLevels(true)
  const [params, setParams] = useSearchParams()
  const filter = readFilter(params)
  // Built afresh each render: the levels add to the course when they load.
  const all = sections(progress)
  const rows = shown(all, filter)
  const tiles = rows.flatMap((r) => r.tiles)
  const [sheet, setSheet] = useState(false)
  // The open tile and the row it was opened from: the sheet steps through that row's tiles.
  const [open, setOpen] = useState<{ tile: Tile; from: string } | null>(null)
  const from = rows.find((r) => r.section.id === open?.from)
  const hero = useRef<HTMLDivElement>(null)
  const folded = useScrolledPast(hero)
  const c = tally(tiles)

  const apply = (f: Filter) => setParams((p) => writeFilter(p, f))
  const clear = () => {
    const before = filter
    apply(NO_FILTER)
    toast('Showing all tiles again', { duration: 5000, action: { label: 'Undo', onClick: () => apply(before) } })
  }

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col px-4 pb-28 sm:px-6">
      <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em]">Progress</h1>
      {/* Once the big number scrolls away, a slim bar keeps it in view. */}
      <div
        aria-hidden={!folded}
        className={cn(
          'sticky top-0 z-10 -mx-4 flex h-12 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur transition-opacity duration-150 sm:-mx-6 sm:px-6',
          folded ? 'opacity-100' : 'pointer-events-none -mb-12 opacity-0',
        )}
      >
        <span className="truncate text-[15px] font-bold">{describe(filter)}</span>
        <span className="ml-auto shrink-0 text-[13px] text-muted-foreground tabular-nums">
          {c.learned.toLocaleString()} of {c.total.toLocaleString()} learned
        </span>
      </div>
      <div ref={hero} className="mt-3">
        <Summary tiles={tiles} scope={describe(filter)} />
      </div>
      <ul key={params.toString()} aria-label="Sections" className="mt-2.5 animate-rise">
        {rows.map((r) => (
          <Row key={r.section.id} section={r.section} tiles={r.tiles} onOpen={(tile) => setOpen({ tile, from: r.section.id })} />
        ))}
      </ul>
      <TileSheet
        tile={open?.tile ?? null}
        tiles={from ? pageOrder(from.section, from.tiles) : []}
        progress={progress}
        onStep={(tile) => setOpen((o) => o && { ...o, tile })}
        onClose={() => setOpen(null)}
      />
      <Dock filter={filter} onOpen={() => setSheet(true)} onClear={clear} />
      <FilterSheet
        open={sheet}
        onOpenChange={setSheet}
        current={filter}
        all={all}
        onShow={(f) => {
          setSheet(false)
          apply(f)
        }}
      />
    </main>
  )
}
