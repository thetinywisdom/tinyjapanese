import { ChevronLeft, PenLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/EmptyState'
import { Card } from '@/components/ui/card'
import { SessionHeader } from '@/components/learn/SessionHeader'
import { getStrokes, STROKE_VIEWBOX } from '@/content/strokes'

const column = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'
/** Time from one stroke to the next: slower for a few strokes, quicker for many, so no character takes over about 4.5 seconds. */
const strokeStep = (n: number) => Math.min(540, 4500 / n)

/** The strokes of one character, drawn in order; once drawn they fade to a faint guide to trace over. */
/** Keyed by each replay, so it starts again from the first stroke. */
function StrokeOrder({ char, strokes }: { char: string; strokes: string[] }) {
  const [faint, setFaint] = useState(false)
  const step = strokeStep(strokes.length)
  useEffect(() => {
    const t = setTimeout(() => setFaint(true), strokes.length * step + 500)
    return () => clearTimeout(t)
  }, [strokes, step])
  return (
    <svg
      role="img"
      aria-label={`The strokes of ${char}, in order`}
      viewBox={`0 0 ${STROKE_VIEWBOX} ${STROKE_VIEWBOX}`}
      className={`absolute inset-0 size-full text-foreground transition-opacity duration-300 ${faint ? 'opacity-20' : ''}`}
    >
      {strokes.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className="animate-stroke"
          style={{ animationDelay: `${i * step}ms`, animationDuration: `${Math.round(step * 0.78)}ms` }}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}

/** A square to trace the character in with a finger or mouse. Nothing is marked; it is only for practice. */
function TracePad() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const fit = () => {
      const scale = window.devicePixelRatio || 1
      c.width = c.clientWidth * scale
      c.height = c.clientHeight * scale
    }
    fit()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit)
    observer?.observe(c)
    return () => observer?.disconnect()
  }, [])

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const scale = e.currentTarget.width / r.width
    return { x: (e.clientX - r.left) * scale, y: (e.clientY - r.top) * scale }
  }
  /** A line from the last point to this one; a tap on its own leaves a dot. */
  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget
    const ctx = c.getContext('2d')
    if (!ctx || !last.current) return
    const p = point(e)
    ctx.strokeStyle = getComputedStyle(c).color
    ctx.lineWidth = c.width * 0.04
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x + 0.01, p.y)
    ctx.stroke()
    last.current = p
  }

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="absolute inset-0 size-full touch-none text-primary"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        last.current = point(e)
        draw(e)
      }}
      onPointerMove={draw}
      onPointerUp={() => (last.current = null)}
      onPointerCancel={() => (last.current = null)}
    />
  )
}

/**
 * Writing practice for a few characters, given as ?c=: each one's strokes are drawn in order,
 * then stay as a faint guide to trace over.
 */
export default function Write() {
  const [params] = useSearchParams()
  const chars = [...new Set(params.get('c') ?? '')].filter((c) => c.trim())
  const [index, setIndex] = useState(0)
  const [play, setPlay] = useState(0)
  const [clear, setClear] = useState(0)
  const [loaded, setLoaded] = useState<{ char: string; strokes: string[] | null } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const char = chars[index]
  // With no character asked for, nothing has loaded either: no strokes (this used to crash the page).
  const strokes = loaded && loaded.char === char ? loaded.strokes : undefined

  useEffect(() => {
    if (!char) return
    let live = true
    getStrokes(char).then(
      (s) => live && setLoaded({ char, strokes: s }),
      () => live && setLoaded({ char, strokes: null }),
    )
    return () => {
      live = false
    }
  }, [char])

  // Moving to the next character keeps focus on the page rather than losing it with the old button.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) first.current = false
    else heading.current?.focus()
  }, [index])

  if (!char)
    // Nothing to write yet: one way forward, and the way back (design system, empty state).
    return (
      <EmptyState
        icon={PenLine}
        title="Writing practice"
        note="Finish a lesson, then choose Practice writing them."
        actions={[
          { to: '/learn', label: 'Start lesson', primary: true },
          { to: '/', label: 'Back to Today' },
        ]}
      />
    )

  const last = index === chars.length - 1
  return (
    <main className={column}>
      <SessionHeader
        heading
        headingRef={heading}
        title={
          <>
            Write{' '}
            <span lang="ja" className="font-jp">
              {char}
            </span>
          </>
        }
        pos={index}
        total={chars.length}
        label="Writing progress"
      />
      <Card className="gap-3 rounded-3xl p-3">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-background">
          {/* A faint cross, as on writing paper, to help place the strokes. */}
          <div aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-border" />
          <div aria-hidden="true" className="absolute inset-y-0 left-1/2 border-l border-dashed border-border" />
          {strokes && <StrokeOrder key={`strokes-${char}-${play}`} char={char} strokes={strokes} />}
          {strokes && <TracePad key={`trace-${char}-${clear}`} />}
          {strokes === null && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-base text-muted-foreground">
              The stroke order for this character isn't here yet.
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 px-2">
          <p className="text-base whitespace-nowrap text-muted-foreground">
            {strokes ? `${strokes.length} ${strokes.length === 1 ? 'stroke' : 'strokes'}` : ' '}
          </p>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" className="h-11 rounded-full text-base" disabled={!strokes} onClick={() => setPlay((p) => p + 1)}>
              Watch again
            </Button>
            <Button type="button" variant="ghost" className="h-11 rounded-full text-base" disabled={!strokes} onClick={() => setClear((c) => c + 1)}>
              Clear
            </Button>
          </div>
        </div>
      </Card>
      <p className="px-2 text-base text-muted-foreground">Watch the order, then trace it with your finger or mouse.</p>
      <div className="mt-auto flex gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          aria-label="Previous"
          disabled={index === 0}
          className="size-12 shrink-0 rounded-full"
          onClick={() => setIndex(index - 1)}
        >
          <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </Button>
        {last ? (
          <Button asChild className={cn(bigButton, 'flex-1')}>
            <Link to="/">Done</Link>
          </Button>
        ) : (
          <Button
            type="button"
            className={cn(bigButton, 'flex-1')}
            onClick={() => {
              setIndex(index + 1)
            }}
          >
            Next
          </Button>
        )}
      </div>
    </main>
  )
}
