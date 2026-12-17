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

const NAMES = ['Your answers', 'Grammar', 'Verb forms', 'Kanji', 'Words', 'Review and Practice', 'Progress', 'Kana', 'Find your level']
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
  it('lists the nine in order, with "Find your level" last', () => {
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(NAMES)
    expect(current()).toBe('Your answers')
    expect(shown()).toEqual(['See why an answer isn’t right'])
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
    expect(current()).toBe('Review and Practice')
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
    expect(screen.getAllByRole('img').map((img) => img.getAttribute('alt'))).toEqual(FEATURES.map((f) => f.alt))
    for (const { alt } of FEATURES) expect(alt.length).toBeGreaterThan(20)
  })
})

describe('the tiles beside a feature', () => {
  it('shows the passed level of "Start at your level" in gold, as on the stones', () => {
    render(<Features phone={false} joined={false} onJoin={() => {}} />)
    const marks = [...document.querySelectorAll('.marks')].find((m) => m.textContent === '日花馬')!
    expect([...marks.children].map((tile) => `${tile.className}: ${tile.querySelector('.pt')?.className ?? ''}`)).toEqual(['goldst: pt m', 'pt l: ', 'pt n: '])
  })
})
