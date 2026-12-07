import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

/** False for a screen kept mounted but hidden (the first visit's earlier test): its bar stays away. */
export const BarShown = createContext(true)

/**
 * A screen's main buttons, fixed at the bottom so they're always in view, with room kept for them below the page
 * (design system: one place for the next step). `row` lays them side by side, for a round ‹ beside the main button.
 * Through a portal: <main> keeps its arrival transform, which would make fixed scroll with the page.
 */
export function BottomBar({ children, row = false, className }: { children: ReactNode; row?: boolean; className?: string }) {
  const shown = useContext(BarShown)
  const box = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    setHeight(el.offsetHeight)
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [shown])
  return (
    <>
      <div aria-hidden="true" className="shrink-0" style={{ height }} />
      {shown &&
        createPortal(
          <div ref={box} data-bottom-bar="" className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background from-80% to-transparent pt-6">
            <div
              className={cn(
                'mx-auto w-full max-w-[480px] px-4 pb-[max(16px,env(safe-area-inset-bottom))]',
                row ? 'flex items-center gap-3' : 'grid gap-2',
                className,
              )}
            >
              {children}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
