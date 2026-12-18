import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Features } from './Features'
import { FEATURES } from './featureList'

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  return () => {
    cleanup()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})

const NAMES = ['Find your level', 'Review and Practice', 'Your answers', 'Kanji', 'Verb forms', 'Grammar', 'Words', 'Progress', 'Kana']
const current = () => document.querySelector('.toc [aria-current=true]')?.textContent
const shown = () => [...document.querySelectorAll('.swaps .on h3')].map((h) => h.textContent)

/** Puts the parts where they'd be after scrolling to step `n`. */
async function scrollTo(n: number) {
  document.querySelectorAll('[data-step]').forEach((step, i) => {
    step.getBoundingClientRect = () => ({ top: (i - n) * innerHeight }) as DOMRect
  })
  await act(async () => {
    dispatchEvent(new Event('scroll'))
    await new Promise((done) => requestAnimationFrame(done))
  })
}

describe('Features', () => {
  it('lists the nine in Brian’s order, with "Find your level" first', () => {
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(NAMES)
    expect(current()).toBe('Find your level')
    expect(shown()).toEqual(['Start at your level'])
  })

  it('shows the one they scrolled to', async () => {
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    await scrollTo(3)
    expect(current()).toBe('Kanji')
    expect(shown()).toEqual(['Remember kanji with your imagination'])
    expect(document.querySelector('.screens .on')).toHaveAttribute('alt', FEATURES[3].alt)
  })

  it('goes straight to a name they tap, without the ones on the way', async () => {
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Progress' }))
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ behavior: 'instant' }))
    expect(current()).toBe('Progress')
    await scrollTo(4)
    expect(current()).toBe('Progress')
    await new Promise((done) => setTimeout(done, 420))
    await scrollTo(5)
    expect(current()).toBe('Grammar')
  })

  it('lets the page go to a name without stopping on a part, for 400ms after the last tap', () => {
    vi.useFakeTimers()
    const { unmount } = render(<Features phone={false} joined={false} onJoin={() => {}} />)
    const snap = () => document.documentElement.style.scrollSnapType
    const tap = (name: string) => act(() => screen.getByRole('button', { name }).click())
    tap('Progress')
    expect(snap()).toBe('none')
    vi.advanceTimersByTime(300)
    tap('Grammar')
    vi.advanceTimersByTime(300)
    expect(snap()).toBe('none')
    vi.advanceTimersByTime(100)
    expect(snap()).toBe('')
    tap('Kana')
    unmount()
    expect(snap()).toBe('')
  })

  it('can be read in full by a screen reader, one after the other', () => {
    render(<Features phone joined={false} onJoin={() => {}} />)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(9)
    const alts = FEATURES.flatMap((f) => [f.alt, ...(f.slides ?? []).map((slide) => slide.alt)])
    expect(screen.getAllByRole('img').map((img) => img.getAttribute('alt'))).toEqual(alts)
    expect(alts).toHaveLength(13)
    for (const alt of alts) expect(alt.length).toBeGreaterThan(20)
  })
})

describe('the pictures of Progress', () => {
  const showing = () => document.querySelector('.screens img.on')?.getAttribute('alt')
  const progress = () => FEATURES.find((f) => f.name === 'Progress')!
  const alts = () => [progress().alt, ...progress().slides!.map((slide) => slide.alt)]
  const tap = (name: string) => act(() => screen.getByRole('button', { name }).click())
  const reduce = (on: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: on && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))

  it('shows the Progress screen, then the 4 walls, each for 2 seconds, then starts again', () => {
    vi.useFakeTimers()
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    tap('Progress')
    expect(alts()).toHaveLength(5)
    for (const alt of [...alts(), alts()[0]]) {
      expect(showing()).toBe(alt)
      act(() => vi.advanceTimersByTime(2000))
    }
  })

  it('stays on the Progress screen for people who asked for less motion', () => {
    reduce(true)
    vi.useFakeTimers()
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    tap('Progress')
    act(() => vi.advanceTimersByTime(10000))
    expect(showing()).toBe(alts()[0])
  })

  it('doesn’t change while another feature shows', () => {
    vi.useFakeTimers()
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    tap('Progress')
    tap('Words')
    act(() => vi.advanceTimersByTime(10000))
    tap('Progress')
    expect(showing()).toBe(alts()[0])
  })
})

describe('the tiles beside a feature', () => {
  it('shows the passed level of "Start at your level" in gold, as on the stones', () => {
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    const marks = [...document.querySelectorAll('.marks')].find((m) => m.textContent === '日心馬')!
    expect([...marks.children].map((tile) => `${tile.className}: ${tile.querySelector('.pt')?.className ?? ''}`)).toEqual(['goldst: pt m', 'pt l: ', 'pt n: '])
  })
})
