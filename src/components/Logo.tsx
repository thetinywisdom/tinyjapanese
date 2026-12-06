import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { KANA, WORDMARK } from './logo-paths'

/** Each stone is one step of progress: Not started (dashed), Learning (the light fill), Mastered (the theme colour). */
const STONES = [
  { face: 'border-[1.5px] border-dashed border-muted-foreground text-foreground', step: 2 },
  { face: 'bg-learning-fill text-foreground', step: 1 },
  { face: 'bg-mastered text-on-mastered shadow-[inset_0_0_0_1px_var(--mastered-edge)]', step: 0 },
] as const

const PLAYED = 'komichi.logo-played'

/** The logo writes こ み ち by itself once per visit: the first time it appears in a tab. */
function firstTimeThisVisit(): boolean {
  try {
    if (sessionStorage.getItem(PLAYED)) return false
    sessionStorage.setItem(PLAYED, '1')
    return true
  } catch {
    return false
  }
}

type LogoProps = {
  /** The side of one stone in px. The wordmark and the gaps follow it. */
  stone?: number
  className?: string
}

/**
 * Komichi: three stepping stones that flip over and write こ み ち, beside the name.
 * The name is read out once, as "Komichi"; the stones are decoration.
 */
export function Logo({ stone = 18, className }: LogoProps) {
  // Each run plays the flip once: the first time in a visit, then again whenever a mouse comes over the logo.
  const [run, setRun] = useState(() => (firstTimeThisVisit() ? 1 : 0))
  const started = useRef(-Infinity)
  const replay = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const now = performance.now()
    if (now - started.current < 1300) return // let a flip finish before the next one starts
    started.current = now
    setRun((r) => r + 1)
  }
  const gap = Math.round(stone * 0.22)
  const rise = gap * 2
  const markWidth = stone * 3 + gap * 2
  const markHeight = stone + rise * 2
  const wordHeight = Math.round(stone * 1.1)
  return (
    <span
      role="img"
      aria-label="Komichi"
      data-play={run > 0 ? '' : undefined}
      onPointerEnter={replay} className={cn('tj-logo flex items-end', className)} style={{ gap: Math.round(stone * 0.5) }}>
      <span key={run} aria-hidden="true" className="relative shrink-0" style={{ width: markWidth, height: markHeight }}>
        {STONES.map((s, i) => (
          <span
            key={KANA[i].kana}
            data-hop=""
            className="tj-logo-stone absolute"
            style={{ left: i * (stone + gap), top: s.step * rise, width: stone, height: stone, ['--d' as string]: `${i * 160}ms` }}
          >
            <span className="tj-logo-flip absolute inset-0">
              <span className={cn('tj-logo-face absolute inset-0 rounded-[28%]', s.face)} />
              <span className={cn('tj-logo-face tj-logo-back absolute inset-0 flex items-center justify-center rounded-[28%]', s.face)}>
                <svg viewBox={KANA[i].viewBox} className="tj-logo-kana size-[60%]" fill="currentColor">
                  <path d={KANA[i].d} />
                </svg>
              </span>
            </span>
          </span>
        ))}
      </span>
      <svg
        aria-hidden="true"
        viewBox={WORDMARK.viewBox}
        className="block shrink-0 text-foreground"
        style={{ height: wordHeight, width: (wordHeight * WORDMARK.width) / WORDMARK.height }}
        fill="currentColor"
      >
        <path d={WORDMARK.d} />
      </svg>
    </span>
  )
}
