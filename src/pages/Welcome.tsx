import { Check } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router'
import { ItemTile } from '@/components/learn/ItemTile'
import { Ruby } from '@/components/learn/Ruby'
import { Logo } from '@/components/Logo'
import { StepBack } from '@/components/StepBack'
import { KANA, WORDMARK } from '@/components/logo-paths'
import { Button } from '@/components/ui/button'
import { STAIR, START_TOTALS, stairResult } from '@/learn/stair'
import type { StartLevel } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { playWin } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { StackTile } from './progress/parts'

/**
 * The first visit. The logo’s stones grow into a stair and ask the learner to read, from the first kana up to N1.
 * Each right answer fills a stone and the stair hops down a step; the first miss (or "Not yet") is taught on the spot,
 * and lessons start at its level. The stones are drawn from the logo: dashed = not started, light = learning,
 * theme colour = mastered.
 */
type State = { k: 'w' } | { k: 'f' } | { k: 's' | 't' | 'r'; i: number } | { k: 'done' }

const N = STAIR.length
const SIZE = 96
const DX = 115 // one step to the right…
const DY = 31 // …and up
const T = 72 // top of the current stone in the stage
const K = 34 / SIZE // the stones' size inside the wordmark
const EASE = 'cubic-bezier(.32,.72,0,1)'
const POP = 'cubic-bezier(.34,1.56,.64,1)'
/** The wordmark: stones and name centred together in the stage. */
const WM = { left: -149.25, top: 114, nameLeft: -22.75, nameWidth: 172 }
const NAME_HEIGHT = (WM.nameWidth * WORDMARK.height) / WORDMARK.width

const LOGO_FACES = [
  'border-dashed border-muted-foreground text-foreground',
  'bg-learning-fill text-foreground',
  'bg-mastered text-on-mastered shadow-[inset_0_0_0_1px_var(--mastered-edge)]',
]
const DASHED = 'border-dashed border-muted-foreground'

/** Where the climb stands: the index of the current stone (N once every stone is read). */
function stepOf(s: State): number | null {
  if (s.k === 's' || s.k === 't' || s.k === 'r') return s.i
  if (s.k === 'done') return N
  return null
}

function missOf(s: State): number | null {
  return s.k === 'r' ? s.i : s.k === 'done' ? N : null
}

/** A small seeded random, so every burst looks the same each time. */
function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CONFETTI = ['var(--mastered)', 'var(--learning-fill)', 'var(--learning)']

/** One right answer’s burst at the stone just read; win k (1–7) celebrates more than the one before. */
function Burst({ k }: { k: number }) {
  const parts = useMemo(() => {
    const rnd = seeded(7 * k)
    const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]
    const between = (a: number, b: number) => a + rnd() * (b - a)
    const cy = T + SIZE / 2
    const out: { cls: string; style: CSSProperties }[] = []
    out.push({
      cls: 'ring rounded-[26px]',
      style: { left: -48, top: cy - 48, width: 96, height: 96, boxShadow: '0 0 0 2px var(--mastered)', animation: `tj-stair-ring ${360 + 40 * k}ms cubic-bezier(.23,1,.32,1) both` },
    })
    const sparks = [0, 0, 4, 6, 8, 8, 10, 10][k]
    for (let j = 0; j < sparks; j++)
      out.push({
        cls: 'spark rounded-[2px] bg-mastered',
        style: {
          left: -1.5,
          top: cy - 6,
          width: 3,
          height: 12,
          ['--a' as string]: `${(360 / sparks) * j + (sparks === 4 ? 22 : 0)}deg`,
          animation: `tj-stair-spark ${380 + 20 * k}ms cubic-bezier(.23,1,.32,1) both`,
        },
      })
    const pop = [0, 0, 0, 0, 8, 14, 22, 0][k]
    const reach = [0, 0, 0, 0, 70, 100, 130, 0][k]
    for (let j = 0; j < pop; j++) {
      const ang = (between(-160, -20) * Math.PI) / 180
      const dist = between(0.5, 1) * reach
      const w = pick([8, 10, 12])
      out.push({
        cls: 'rounded-[2px]',
        style: {
          left: -w / 2,
          top: cy - 4,
          width: w,
          height: Math.round(w * 0.45),
          background: pick(CONFETTI),
          ['--dx' as string]: `${Math.round(Math.cos(ang) * dist * 1.4)}px`,
          ['--up' as string]: `${Math.round(Math.sin(ang) * dist)}px`,
          ['--fall' as string]: `${Math.round(between(60, 140))}px`,
          ['--r' as string]: `${Math.round(between(-540, 540))}deg`,
          animation: `tj-stair-pop 900ms cubic-bezier(.2,.6,.35,1) ${Math.round(between(0, 80))}ms both`,
        },
      })
    }
    if (k >= 6)
      out.push({
        cls: 'rounded-full',
        style: {
          left: -160,
          top: cy - 160,
          width: 320,
          height: 320,
          background: 'radial-gradient(closest-side,color-mix(in oklab,var(--mastered) 22%,transparent),transparent)',
          animation: 'tj-stair-glow 900ms ease-out both',
        },
      })
    return out
  }, [k])
  return (
    <div aria-hidden="true" className="tj-stair-fx pointer-events-none absolute top-0 left-1/2">
      {parts.map((p, j) => (
        <span key={j} className={cn('p', p.cls)} style={p.style} />
      ))}
    </div>
  )
}

/** The last win: confetti falls over the whole screen. */
function Rain() {
  const parts = useMemo(() => {
    const rnd = seeded(49)
    const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]
    const between = (a: number, b: number) => a + rnd() * (b - a)
    return Array.from({ length: 36 }, () => {
      const w = pick([8, 10, 12, 14])
      return {
        left: `${between(0, 97).toFixed(1)}%`,
        top: -24,
        width: w,
        height: Math.round(w * 0.45),
        background: pick(CONFETTI),
        ['--sway' as string]: `${Math.round(between(-40, 40))}px`,
        ['--r' as string]: `${Math.round(between(-720, 720))}deg`,
        animation: `tj-stair-rain ${Math.round(between(1500, 2400))}ms cubic-bezier(.3,.1,.6,1) ${Math.round(between(0, 500))}ms both`,
      } as CSSProperties
    })
  }, [])
  return (
    <div aria-hidden="true" className="tj-stair-fx pointer-events-none absolute inset-0 overflow-hidden">
      {parts.map((style, j) => (
        <span key={j} className="p rounded-[2px]" style={style} />
      ))}
    </div>
  )
}

function Stones({ state, burst }: { state: State; burst: { k: number; id: number } | null }) {
  const n = stepOf(state)
  const miss = missOf(state)
  const home = miss === null ? null : stairResult(miss).home
  const quiz = n !== null
  const p = home ?? Math.min(n ?? 0, N - 1) // after the last stone the stair stays put: it only fills
  const lead = state.k === 'done' ? 900 : 60 // after the last win, the celebration plays before the stair steps back
  const wave: Record<number, number> = { [p - 2]: 0, [p - 1]: 40, [p]: 80, [p + 1]: 110, [p + 2]: 130 }
  const welcome = state.k === 'w'
  const container: CSSProperties =
    state.k === 'w'
      ? { transform: `translate(${WM.left + SIZE * K * 0.5}px,${WM.top - K * T}px) scale(${K})`, transition: `transform 520ms ${EASE} 260ms` }
      : state.k === 'f'
        ? { transform: `translate(${-DX}px,22px)`, transition: `transform 560ms ${EASE} 60ms` }
        : { transform: 'none', transition: `transform 480ms ${EASE} 80ms` }
  // The hop of earlier stones on big wins (5 and up), once the stair has landed.
  const hopFrom = burst && burst.k >= 5 ? Math.max(0, Math.min(burst.k, N - 1) - 3) : null
  const dashWidth = welcome ? `${1.5 / K}px` : '1.5px'
  const dashTransition = `border-width 560ms ${EASE} 60ms`
  return (
    <div aria-hidden="true" className="absolute top-0 left-1/2 size-0 origin-top-left" style={container}>
      {STAIR.map((step, i) => {
        const delay = quiz ? lead + (wave[i] ?? (i > p ? 130 : 0)) : 0
        const mastered = n !== null && i < n
        const current = n === i && state.k === 's'
        const learning = n === i && (state.k === 't' || state.k === 'r')
        const ringed = home === i
        const char = step.text.length === 1 ? 'text-[44px]' : 'text-[32px]'
        const face = 'absolute inset-0 flex items-center justify-center rounded-[28%] font-jp font-medium'
        return (
          <div
            key={step.text}
            className="absolute size-24"
            style={{
              left: -SIZE / 2 + DX * i,
              top: T - DY * i,
              translate: quiz ? `${-DX * p}px 0` : '0 0',
              opacity: i >= 3 && !quiz ? 0 : 1,
              transition: `translate 460ms cubic-bezier(.3,.7,.4,1) ${delay}ms, opacity 300ms ease-out`,
            }}
          >
            <div
              className="absolute inset-0"
              style={{ transform: `translateY(${quiz ? DY * p : 0}px)`, transition: `transform 460ms cubic-bezier(.36,-1.15,.6,1) ${delay}ms` }}
            >
              {i < 3 ? (
                // The logo’s stones flip over to empty ones.
                <div className="absolute inset-0 [perspective:700px]">
                  <div
                    className="absolute inset-0 [transform-style:preserve-3d]"
                    style={{
                      transform: welcome ? 'none' : 'rotateY(180deg)',
                      transition: `transform 560ms cubic-bezier(.77,0,.175,1) ${welcome ? 0 : 420 + 120 * i}ms`,
                    }}
                  >
                    <div
                      className={cn(face, LOGO_FACES[i], '[backface-visibility:hidden]')}
                      style={i === 0 ? { borderWidth: dashWidth, transition: dashTransition } : undefined}
                    >
                      <svg viewBox={KANA[i].viewBox} className="size-[60%]" fill="currentColor">
                        <path d={KANA[i].d} />
                      </svg>
                    </div>
                    <div
                      className={cn(face, DASHED, '[backface-visibility:hidden] [transform:rotateY(180deg)]')}
                      style={{ borderWidth: dashWidth, transition: dashTransition }}
                    />
                  </div>
                </div>
              ) : (
                <div className={cn(face, DASHED)} style={{ borderWidth: '1.5px' }} />
              )}
              <div
                className="absolute inset-0"
                style={{ opacity: current ? 1 : 0, transition: `opacity 160ms ease-out ${current ? 140 : 0}ms` }}
              >
                <div
                  lang="ja"
                  className={cn(face, char, 'bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border)]')}
                  style={{ transform: current ? 'none' : 'scale(.88)', transition: `transform 320ms ${POP} ${current ? 140 : 0}ms` }}
                >
                  {step.text}
                </div>
              </div>
              <div className="absolute inset-0" style={{ opacity: learning ? 1 : 0, transition: 'opacity 160ms ease-out' }}>
                <div lang="ja" className={cn(face, char, 'bg-learning-fill text-foreground')}>
                  {step.text}
                </div>
              </div>
              <div className="absolute inset-0" style={{ opacity: mastered ? 1 : 0, transition: 'opacity 160ms ease-out' }}>
                <div
                  className="tj-stair-hopper absolute inset-0"
                  style={
                    hopFrom !== null && burst && i >= hopFrom && i < burst.k
                      ? // consecutive wins alternate two identical keyframes, so the hop plays again each time
                        { animation: `tj-stair-hop${burst.k % 2 ? '' : '-b'} 520ms ease-out ${620 + 70 * (i - hopFrom)}ms both` }
                      : undefined
                  }
                >
                  <div
                    lang="ja"
                    className={cn(face, char, 'bg-mastered text-on-mastered shadow-[inset_0_0_0_1px_var(--mastered-edge)]')}
                    style={{ transform: mastered ? 'none' : 'scale(.9)', transition: `transform 280ms ${POP}` }}
                  >
                    {step.text}
                  </div>
                </div>
              </div>
              <div
                className="absolute -inset-x-8 top-[104px] text-center font-bold"
                style={{ opacity: mastered || learning ? 1 : 0, transition: 'opacity 200ms ease-out 200ms' }}
              >
                {step.level}
              </div>
              <span
                className="absolute -inset-1.5 rounded-[32px] shadow-[0_0_0_2px_var(--foreground)]"
                style={{ opacity: ringed ? 1 : 0, transition: `opacity 200ms ease-out ${ringed ? lead + 560 : 0}ms` }}
              />
              <div
                className="absolute -inset-x-10 top-[128px] text-center text-muted-foreground"
                style={{ opacity: ringed ? 1 : 0, transition: `opacity 200ms ease-out ${ringed ? lead + 560 : 0}ms` }}
              >
                Start here
              </div>
            </div>
          </div>
        )
      })}
      {/* The name beside the stones in the wordmark, at the stones' scale undone. */}
      <svg
        viewBox={WORDMARK.viewBox}
        fill="currentColor"
        className="absolute block text-foreground"
        style={{
          left: (WM.nameLeft - (WM.left + SIZE * K * 0.5)) / K,
          top: (WM.top + SIZE * K - NAME_HEIGHT - (WM.top - K * T)) / K,
          width: WM.nameWidth / K,
          height: NAME_HEIGHT / K,
          opacity: welcome ? 1 : 0,
          transition: welcome ? 'opacity 220ms ease-out 500ms' : 'opacity 120ms ease-out',
        }}
      >
        <path d={WORDMARK.d} />
      </svg>
    </div>
  )
}

const bigButton = 'h-13 w-full rounded-full text-base font-bold'
const ghostButton = cn(bigButton, 'text-muted-foreground')
const titleClass = 'text-center text-[32px] leading-10 font-bold tracking-[-0.01em] text-balance'

const backOf = (s: State): State | null => {
  switch (s.k) {
    case 'w':
      return null
    case 'f':
      return null
    case 's':
      return s.i === 0 ? { k: 'f' } : { k: 's', i: s.i - 1 }
    case 't':
      return { k: 's', i: s.i }
    case 'r':
      return { k: 't', i: s.i }
    case 'done':
      return { k: 's', i: N - 1 }
  }
}

export default function Welcome() {
  const { progress, update } = useProgress()
  const navigate = useNavigate()
  const location = useLocation()
  // Back from the verb forms test returns to the stair’s result.
  const [state, setState] = useState<State>(() => {
    const miss = (location.state as { miss?: number } | null)?.miss
    if (miss !== undefined) return miss >= N ? { k: 'done' } : { k: 'r', i: miss }
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? { k: 'f' } : { k: 'w' }
  })
  const [burst, setBurst] = useState<{ k: number; id: number } | null>(null)
  /** What was picked on each step, so Back shows it again and it can be changed. */
  const [picks, setPicks] = useState<Record<number, string>>({})
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  // Onboarding opens on the wordmark in the middle; after a beat its stones flip into the empty stair.
  useEffect(() => {
    if (state.k !== 'w') return
    const t = setTimeout(() => setState({ k: 'f' }), 900)
    return () => clearTimeout(t)
  }, [state.k])

  // Each step’s heading takes focus, as a new page’s would, so keyboard and screen reader users follow along.
  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
  }, [state])

  const go = (next: State) => {
    moved.current = true
    setState(next)
  }
  const back = () => {
    const prev = backOf(state)
    if (!prev) return
    setBurst(null)
    go(prev)
  }
  const answer = (i: number, option: string) => {
    setPicks((p) => ({ ...p, [i]: option }))
    if (option !== STAIR[i].answer) return go({ k: 't', i }) // a wrong pick is a "Not yet": it’s taught, the climb stops
    if (progress.settings.sound !== false) playWin(i)
    setBurst({ k: i + 1, id: Date.now() })
    go(i + 1 < N ? { k: 's', i: i + 1 } : { k: 'done' })
  }
  const begin = (startLevel: StartLevel, to: string, state?: { miss: number }) => {
    // The climb is a kana and kanji placement too: Settings' Find your level shows where it put you.
    update((p) => ({
      ...p,
      settings: { ...p.settings, startLevel, placement: { ...p.settings.placement, kana: startLevel === 'kana' ? 'Kana' : startLevel } },
    }))
    navigate(to, { replace: true, state })
  }

  const miss = missOf(state)
  const result = miss === null ? null : stairResult(miss)
  const prev = backOf(state)

  let title: string | null = null
  if (state.k === 's') title = state.i === 0 ? 'How do you read this?' : 'And this one?'
  else if (state.k === 't') title = 'Let’s learn this one'
  else if (result) title = result.title

  return (
    <main className="tj-stair relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden px-4 pb-[calc(max(16px,env(safe-area-inset-bottom))+136px)]">
      <div className="relative flex h-14 shrink-0 items-center">
        {/* Once the welcome’s own wordmark has turned into the stair, the logo sits on top. A step back is the round ‹ beside the main button. */}
        {state.k !== 'w' && (
          <div className="tj-onb-in pointer-events-none absolute inset-x-0 top-0 flex h-14 items-center justify-center" style={{ ['--in' as string]: '640ms' }}>
            <Logo stone={18} />
          </div>
        )}
      </div>
      <div className="flex-1" />
      <div className="flex h-20 shrink-0 items-center justify-center [@media(max-height:720px)]:h-16">
        {title && (
          <h1 key={title} ref={heading} tabIndex={-1} className={cn(titleClass, 'tj-onb-in outline-none [@media(max-height:720px)]:text-2xl [@media(max-height:720px)]:leading-8')}>
            {title}
            {state.k === 's' && <span className="sr-only"> {STAIR[state.i].text}</span>}
          </h1>
        )}
      </div>
      {/* At first the wordmark sits in the middle of the screen; it glides up as its stones grow into the stair. */}
      <div
        className="flex shrink-0 flex-col"
        style={{ transform: state.k === 'w' ? 'translateY(108px)' : 'none', transition: `transform 520ms ${EASE} 260ms` }}
      >
      {/* On a short screen the stair shrinks, so the question and the fixed buttons below both stay in view. */}
      <div className="relative h-[256px] shrink-0 [@media(max-height:720px)]:h-[180px]">
        <div className="absolute inset-0 origin-top [@media(max-height:720px)]:scale-70">
          <Stones state={state} burst={burst} />
        </div>
        {/* Stones beyond the column, and the level names under them, fade into the page instead of stopping at a hard edge. Tablet and desktop only: on a phone the screen edge is the edge, and a fade there would wash out the stone just answered. */}
        <div aria-hidden="true" className="pointer-events-none absolute top-0 -bottom-6 -left-4 hidden w-12 sm:block [@media(max-height:720px)]:-bottom-4 bg-gradient-to-r from-background from-40% to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute top-0 -bottom-6 -right-4 hidden w-12 sm:block [@media(max-height:720px)]:-bottom-4 bg-gradient-to-l from-background from-40% to-transparent" />
        {burst && <Burst key={burst.id} k={burst.k} />}
      </div>
      {/* Room under the stair, so the level names under its lower stones never crowd what follows. */}
      <div className="relative mt-6 min-h-[196px] shrink-0 [@media(max-height:720px)]:mt-4">
        {state.k === 'w' && <h1 className="sr-only">Komichi</h1>}
        {state.k === 'f' && (
          <div className="tj-onb-in flex flex-col gap-2 text-center" style={{ ['--in' as string]: '640ms' }}>
            <h1 ref={heading} tabIndex={-1} className={cn(titleClass, 'outline-none')}>
              First, let’s find your level
            </h1>
            <p className="text-balance text-muted-foreground">Read what you can, from the first kana up. Anything new, we’ll teach you.</p>
          </div>
        )}
        {state.k === 's' && (
          <div key={state.i} className="tj-onb-in flex flex-col gap-2" style={{ ['--in' as string]: '340ms' }}>
            {STAIR[state.i].options.map((o) => (
              <button
                key={o}
                aria-pressed={picks[state.i] === o}
                type="button"
                lang={STAIR[state.i].romaji ? undefined : 'ja'}
                onClick={() => answer(state.i, o)}
                className={cn(
                  'tj-stair-option flex h-13 items-center justify-center rounded-2xl bg-card text-xl text-foreground shadow-[inset_0_0_0_1px_var(--border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                  STAIR[state.i].romaji ? 'font-bold' : 'font-jp font-medium',
                  picks[state.i] === o && 'relative bg-primary/10 shadow-[inset_0_0_0_2px_var(--primary)]',
                )}
              >
                {o}
                {picks[state.i] === o && <Check className="absolute right-4 size-4 animate-rise-sm text-primary" strokeWidth={3} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
        {state.k === 't' && <TeachCard i={state.i} />}
        {result && (
          <div key="result" className="tj-onb-in flex flex-col gap-4">
            <section className="flex flex-col items-center gap-3 rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]">
              <h2 className="text-center text-xl font-bold">Your lessons start with {result.start}</h2>
              {/* Six equal columns: on the narrowest phones the tiles shrink a little rather than spill out of the card. */}
              <div className="grid w-full max-w-[304px] grid-cols-6 gap-2" role="img" aria-label={`${START_TOTALS[result.start].toLocaleString()} to learn`}>
                {[...result.sample].map((c) => (
                  <ItemTile key={c} text={c} level={0} className="aspect-square w-full text-xl" />
                ))}
                <div className="aspect-square w-full">
                  <StackTile more={START_TOTALS[result.start] - result.sample.length} />
                </div>
              </div>
              {/* Where to start is part of the result, so changing it sits inside the card. */}
              <button
                type="button"
                onClick={() => begin(result.start, '/settings#start')}
                className="-mb-2 h-11 rounded-full px-3 font-bold text-muted-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                Choose where to start
              </button>
            </section>
          </div>
        )}
      </div>
      </div>
      <div className="flex-1" />
      {/* The buttons stay fixed at the bottom of the screen, so they’re always in view however short the window is.
          Through a portal: <main> keeps its arrival transform, which would make fixed scroll with the page. */}
      {createPortal(
        <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background from-80% to-transparent pt-6">
          <div className="mx-auto flex min-h-[112px] w-full max-w-[430px] flex-col justify-end gap-2 px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        {state.k === 'f' && (
          <>
            <Button className={cn(bigButton, 'tj-onb-in')} style={{ ['--in' as string]: '720ms' }} onClick={() => go({ k: 's', i: 0 })}>
              Start
            </Button>
            <Button variant="ghost" className={cn(ghostButton, 'tj-onb-in')} style={{ ['--in' as string]: '760ms' }} onClick={() => begin('kana', '/learn')}>
              I’m new to Japanese
            </Button>
          </>
        )}
        {state.k === 's' && (
          <div className="flex items-center gap-3">
            {prev && <StepBack label="Previous step" onClick={back} />}
            <Button key="not-yet" variant="ghost" className={cn(ghostButton, 'tj-onb-in flex-1')} onClick={() => go({ k: 't', i: state.i })}>
              Not yet
            </Button>
          </div>
        )}
        {state.k === 't' && (
          <div className="flex items-center gap-3">
            {prev && <StepBack label="Previous step" onClick={back} />}
            <Button key={`next-${state.i}`} className={cn(bigButton, 'tj-onb-in flex-1')} onClick={() => go({ k: 'r', i: state.i })}>
              Next
            </Button>
          </div>
        )}
        {result && (
          <>
            {/* Past kana, the verb forms and grammar tests follow: the normal Find your level tests, not the stair. */}
            <div className="flex items-center gap-3">
              {prev && <StepBack label="Previous step" onClick={back} />}
              {result.start !== 'kana' ? (
                <Button key="continue" className={cn(bigButton, 'tj-onb-in flex-1')} onClick={() => begin(result.start, '/placement/first', { miss: miss! })}>
                  Continue to verb forms
                </Button>
              ) : (
                <Button key="first" className={cn(bigButton, 'tj-onb-in flex-1')} onClick={() => begin(result.start, '/learn')}>
                  Start first lesson
                </Button>
              )}
            </div>
            {result.start !== 'kana' && (
              <Button key="first" variant="secondary" className={cn(bigButton, 'tj-onb-in')} onClick={() => begin(result.start, '/learn')}>
                Start first lesson
              </Button>
            )}
          </>
        )}
                </div>
        </div>,
        document.body,
      )}
      {state.k === 'done' && burst?.k === N && <Rain key={burst.id} />}
    </main>
  )
}

/** What a missed stone was: the reading over the word and its meaning, or a kana’s sound; then its level. */
function TeachCard({ i }: { i: number }) {
  const step = STAIR[i]
  return (
    <div className="tj-onb-in flex flex-col items-center gap-2 rounded-[20px] bg-card px-4 py-5 text-center shadow-[inset_0_0_0_1px_var(--border)]">
      {step.meaning ? (
        <>
          <Ruby text={[[step.text, step.answer]]} className="text-[40px] leading-12 font-medium" />
          <span className="text-xl font-bold">{step.meaning}</span>
        </>
      ) : (
        <>
          <span lang="ja" className="font-jp text-[40px] leading-12 font-medium">
            {step.text}
          </span>
          <span className="text-xl font-bold">Sounds like “{step.romaji}”</span>
        </>
      )}
      <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">{step.level}</span>
    </div>
  )
}
