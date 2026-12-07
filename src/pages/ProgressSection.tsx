import { ChevronLeft, Play } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { createPortal } from 'react-dom'
import { useAllLevels } from '@/content/levels'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'
import ComingSoon from './ComingSoon'
import { KanjiHelp, ProgressTile, Summary, useScrolledPast, WordsHelp } from './progress/parts'
import { hasFurigana, kanaGroups, pageOrder, sections, tally, type Section, type Tile } from './progress/sections'
import { TileSheet } from './progress/TileSheet'

function Grid({ section, onOpen }: { section: Section; onOpen: (t: Tile) => void }) {
  if (section.area === 'kana')
    return (
      <div className="flex flex-col gap-5">
        {kanaGroups(section.tiles).map((g) => {
          const c = tally(g.rows.flatMap((r) => r.cells.filter((t): t is Tile => t !== null)))
          return (
            <section key={g.title} aria-label={`${section.title}: ${g.title.toLowerCase()}`} className="flex flex-col gap-3">
              <h2 className="flex items-baseline justify-between">
                <span className="text-base font-bold">{g.title}</span>
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {c.learned} / {c.total}
                </span>
              </h2>
              <ul
                aria-label={`${section.title} ${g.title.toLowerCase()}`}
                className="grid items-center gap-2"
                style={{ gridTemplateColumns: `1.875rem repeat(${g.columns}, minmax(0, 1fr))` }}
              >
                {g.rows.flatMap((r) => [
                  <li key={r.label} aria-hidden="true" className="text-xs font-bold text-muted-foreground">
                    {r.label}
                  </li>,
                  ...r.cells.map((t, i) =>
                    t ? (
                      <li key={t.key}>
                        <ProgressTile tile={t} shape="square" onOpen={onOpen} className="aspect-auto h-[52px]" />
                      </li>
                    ) : (
                      <li key={`${r.label}-${i}`} aria-hidden="true" />
                    ),
                  ),
                ])}
              </ul>
            </section>
          )
        })}
      </div>
    )
  return (
    <ul
      aria-label={section.title}
      className={section.shape === 'square' ? 'grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2' : 'flex flex-wrap gap-2'}
    >
      {section.tiles.map((t) => (
        <li key={t.key}>
          <ProgressTile tile={t} shape={section.shape} tall={hasFurigana(section)} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  )
}

/** One section on its own page: every tile in it, each opening a sheet about it. Back returns to the list where it was. */
export default function ProgressSection() {
  const { section: id } = useParams()
  const { progress } = useProgress()
  const loaded = useAllLevels(true)
  const navigate = useNavigate()
  const location = useLocation()
  // Built afresh each render: the levels add to the course when they load.
  const all = sections(progress)
  const section = all.find((s) => s.id === id)
  const [open, setOpen] = useState<Tile | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const folded = useScrolledPast(title)

  if (!section) return loaded ? <ComingSoon title="Page not found" /> : null
  const c = tally(section.tiles)
  // Back to the list as it was, filter and all; straight to it when this page was opened directly.
  const back = () => (location.key !== 'default' ? navigate(-1) : navigate('/progress'))

  return (
    <main className={cn('mx-auto flex w-full max-w-[720px] flex-col px-4 sm:px-6', c.learned > 0 ? 'pb-28' : 'pb-10')}>
      <div
        aria-hidden={!folded}
        className={cn(
          'sticky top-0 z-10 -mx-4 flex h-[52px] items-center gap-1.5 border-b border-border bg-background/90 px-3 backdrop-blur transition-opacity duration-150 sm:-mx-6 sm:px-5',
          folded ? 'opacity-100' : 'pointer-events-none -mb-[52px] opacity-0',
        )}
      >
        <button type="button" tabIndex={folded ? 0 : -1} aria-label="Back to Progress" onClick={back} className="relative flex size-9 items-center justify-center rounded-full after:absolute after:-inset-1">
          <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </button>
        <span className="text-base font-bold">{section.title}</span>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
          {c.learned} of {c.total} learned
        </span>
      </div>
      <button
        type="button"
        onClick={back}
        className="mt-1 -ml-2 flex h-11 shrink-0 items-center gap-0.5 self-start rounded-full pr-2 text-base font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
        Progress
      </button>
      <div className="flex h-10 shrink-0 items-center gap-1">
        <h1 ref={title} className="text-3xl leading-tight font-bold tracking-[-0.02em]">
          {section.title}
        </h1>
        {section.help === 'kanji' && <KanjiHelp />}
        {section.help === 'words' && <WordsHelp />}
      </div>
      <div className="mt-3">
        <Summary tiles={section.tiles} size="md" />
      </div>
      <div className="mt-4">
        <Grid section={section} onOpen={setOpen} />
      </div>
      <TileSheet tile={open} tiles={pageOrder(section)} progress={progress} onStep={setOpen} onClose={() => setOpen(null)} />
      {/* Practice what you've learned here: straight in, no sheet. */}
      {c.learned > 0 &&
        createPortal(
          <div className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-30">
            <div className="mx-auto flex w-full max-w-[720px] justify-center px-4 sm:px-6">
              <button
                type="button"
                onClick={() => navigate(`/practice?section=${section.id}`)}
                className="pointer-events-auto flex h-14 items-center gap-2 rounded-full bg-foreground px-6 text-base font-bold text-background shadow-[0_8px_24px_-8px_rgb(0_0_0/0.35)] transition-[scale] duration-150 active:scale-[0.96]"
              >
                <Play className="size-4 fill-current" aria-hidden="true" />
                Practice {c.learned} {c.learned === 1 ? 'tile' : 'tiles'}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </main>
  )
}
