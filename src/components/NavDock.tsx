import { ChevronDown, House, LayoutGrid, Settings, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router'
import { cn } from '@/lib/utils'

/** What the Progress tab shows when it holds the page's filter: the filter's name, or null for all tiles. */
export interface DockFilter {
  label: string | null
  /** The filter in words, for screen readers: "All tiles", "N5", "N5 and grammar: learning". */
  description: string
  onOpen: () => void
  onClear: () => void
}

/** The three places with a dock. Every other page (lessons, section pages, tests, About) has none. */
export const DOCK_PATHS = ['/', '/progress', '/settings']

const glass = 'bg-glass shadow-float shadow-[inset_0_0_0_1px_var(--border)] backdrop-blur-md'
const press = 'outline-none transition-[background-color,color,scale] duration-150 ease-out active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
const tab = 'flex h-11 min-w-0 items-center gap-2 rounded-full text-base font-bold whitespace-nowrap'
const on = 'bg-foreground text-background'
const off = 'text-foreground hover:bg-secondary/70'

/**
 * The split dock: Today and Progress in one pill on the left, Settings in a circle on the right.
 * On Progress the tab holds the page's filter: "Progress · All ▾" opens the filter sheet, and with a filter
 * on, the filter's name takes the word's place ("N5 ×", the grid icon still says Progress) and × clears it.
 * Today shrinks to its icon there to make room. When even that doesn't fit (a small phone, larger text), the
 * tab drops "· All", and a long filter name is cut short as a last resort.
 */
export function NavDock({ filter }: { filter?: DockFilter }) {
  const { pathname } = useLocation()
  const place = pathname === '/progress' ? 'progress' : pathname === '/settings' ? 'settings' : 'today'
  const onProgress = place === 'progress'

  // Tight: the full dock doesn't fit beside the Settings circle. The full width is remembered so the dock
  // can go back to full once there is room again.
  const box = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLElement>(null)
  const full = useRef(0)
  const [tight, setTight] = useState(false)
  // A new place or filter name starts from the full dock and measures again.
  const key = `${place}|${filter?.label ?? ''}`
  const [measured, setMeasured] = useState(key)
  if (measured !== key) {
    setMeasured(key)
    setTight(false)
  }
  useLayoutEffect(() => {
    const el = box.current
    const nav = pill.current
    if (!el || !nav) return
    const check = () => {
      if (!tight || full.current === 0) full.current = nav.scrollWidth
      const pad = getComputedStyle(el)
      // Room for the pill: the row's inner width less the Settings circle (56) and the gap between them (8).
      const room = el.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight) - 56 - 8
      const next = full.current > room
      if (next !== tight) setTight(next)
    }
    if (!tight) full.current = 0
    check()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [tight, key])

  // Rendered into <body>: a page's arrival animation leaves a transform on <main>, which would pin a
  // fixed dock inside it to the bottom of the page instead of the screen.
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-30">
      {/* As wide as the page under it, so the dock's two ends line up with the page's edges (Settings is narrower). */}
      <div ref={box} className={cn('mx-auto flex w-full items-center justify-between gap-2 px-4', place === 'settings' ? 'max-w-[480px]' : 'max-w-[720px] sm:px-6')}>
        <nav ref={pill} aria-label="Main" className={cn('pointer-events-auto flex min-w-0 items-center gap-1 rounded-full p-1.5', glass)}>
          <Link
            to="/"
            aria-current={place === 'today' ? 'page' : undefined}
            aria-label={onProgress ? 'Today' : undefined}
            className={cn(tab, press, onProgress ? 'w-11 shrink-0 justify-center' : 'pr-4 pl-3', place === 'today' ? on : off)}
          >
            <House className="size-5 shrink-0" aria-hidden="true" />
            {!onProgress && 'Today'}
          </Link>
          {onProgress && filter ? (
            <span className={cn('flex min-w-0 items-center rounded-full', on)}>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-current="page"
                aria-label={`Progress, showing ${filter.description}. Change what to show`}
                onClick={filter.onOpen}
                className={cn(tab, press, 'pl-3', filter.label ? 'pr-1' : 'pr-3.5')}
              >
                <LayoutGrid className="size-5 shrink-0" aria-hidden="true" />
                {filter.label ? (
                  <span className="min-w-0 truncate">{filter.label}</span>
                ) : (
                  <>
                    <span>Progress</span>
                    {!tight && (
                      <>
                        <span aria-hidden="true" className="opacity-70">
                          ·
                        </span>
                        <span>All</span>
                      </>
                    )}
                    <ChevronDown className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  </>
                )}
              </button>
              {filter.label && (
                <button
                  type="button"
                  aria-label="Clear filter, show all tiles"
                  onClick={filter.onClear}
                  className={cn('mr-0.5 flex size-10 shrink-0 items-center justify-center rounded-full', press)}
                >
                  <X className="size-4" strokeWidth={2.6} aria-hidden="true" />
                </button>
              )}
            </span>
          ) : (
            <Link
              to="/progress"
              aria-current={onProgress ? 'page' : undefined}
              className={cn(tab, press, 'pr-4 pl-3', onProgress ? on : off)}
            >
              <LayoutGrid className="size-5 shrink-0" aria-hidden="true" />
              Progress
            </Link>
          )}
        </nav>
        <Link
          to="/settings"
          aria-label="Settings"
          aria-current={place === 'settings' ? 'page' : undefined}
          className={cn(
            'pointer-events-auto flex size-14 shrink-0 items-center justify-center rounded-full',
            press,
            place === 'settings' ? cn(on, 'shadow-float') : cn(glass, 'text-foreground'),
          )}
        >
          <Settings className="size-[22px]" aria-hidden="true" />
        </Link>
      </div>
    </div>,
    document.body,
  )
}
