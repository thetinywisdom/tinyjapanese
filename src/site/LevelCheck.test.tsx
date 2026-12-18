import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useReducer } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LevelCheck } from './LevelCheck'
import { FIRST, next } from './rules'
import { MISTAKES, WORDS } from './content'
import { plain } from './furigana'

function Started() {
  const [check, go] = useReducer(next, FIRST)
  return <LevelCheck check={check} go={go} />
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => userEvent.click(button(name))
const heading = (name: string | RegExp) => screen.getByRole('heading', { name })
/** The text without the readings over it. */
const bare = (el: Element) => {
  const copy = el.cloneNode(true) as Element
  copy.querySelectorAll('rt').forEach((rt) => rt.remove())
  return copy.textContent
}
const tapPiece = async (level: number, piece: number) => {
  const pieces = within(screen.getByRole('group', { name: 'Which part has the mistake?' })).getAllByRole('button')
  expect(pieces.map(bare)).toEqual(MISTAKES[level].pieces.map(plain))
  await userEvent.click(pieces[piece])
}

beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: false })))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('step 1 on screen', () => {
  it('asks for the reading, with no furigana, and 4 readings to pick from', () => {
    render(<Started />)
    expect(heading(/Read the kanji/)).toHaveTextContent('N5')
    expect(screen.getByText('Step 1 of 3')).toBeVisible()
    const group = screen.getByRole('group', { name: 'How do you read this?' })
    expect(within(group).getAllByRole('button')).toHaveLength(4)
    expect(document.querySelector('rt')).toBeNull()
    // The word is on a tile, and the tiles are only drawn. So it's here as text too.
    expect(screen.getByText('電車', { selector: '.only' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Back/ })).toBeNull()
  })

  it('marks a right answer, shows the reading, and moves on by itself', () => {
    vi.useFakeTimers()
    render(<Started />)
    act(() => button('でんしゃ').click())
    expect(within(button(/でんしゃ/)).getByRole('img', { name: 'Right' })).toBeVisible()
    expect(document.querySelector('rt')).toBeVisible()
    act(() => vi.advanceTimersByTime(300))
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('学校')
    expect(heading(/Read the kanji/)).toHaveFocus()
  })

  // The next answers come up under the finger that's still tapping.
  it('ignores a double tap: the second tap never answers the next question', () => {
    vi.useFakeTimers()
    render(<Started />)
    act(() => button('でんしゃ').click())
    act(() => vi.advanceTimersByTime(300 + 150))
    act(() => button('Not sure').click())
    act(() => button('がっこう').click())
    expect(screen.queryByRole('img', { name: 'Right' })).toBeNull()
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('学校')
    act(() => vi.advanceTimersByTime(50))
    act(() => button('がっこう').click())
    expect(within(button(/がっこう/)).getByRole('img', { name: 'Right' })).toBeVisible()
  })

  // The button with "Right" is soon gone, so the heading that gets the focus says it first.
  it('says "Right" before the next question to a screen reader, once', () => {
    vi.useFakeTimers()
    render(<Started />)
    expect(heading('N5 Read the kanji')).toBeInTheDocument()
    act(() => button('でんしゃ').click())
    act(() => vi.advanceTimersByTime(300))
    expect(heading('Right. N5 Read the kanji')).toHaveFocus()
    expect(screen.getByText('Right.')).toHaveClass('only')
    act(() => vi.advanceTimersByTime(200))
    act(() => button('Not sure').click())
    act(() => button('Next').click())
    expect(heading('Your level after step 1: beginner')).toHaveFocus()
  })

  it('says "Right" before the result too, when the last word was right', () => {
    vi.useFakeTimers()
    render(<Started />)
    for (const { right } of WORDS.flat()) {
      act(() => vi.advanceTimersByTime(200))
      act(() => button(right).click())
      act(() => vi.advanceTimersByTime(300))
      act(() => vi.advanceTimersByTime(580))
    }
    expect(heading('Right. Your level after step 1: about N1')).toHaveFocus()
  })

  it('shows what they picked, the right reading and why after another answer', async () => {
    render(<Started />)
    await click('てんしゃ')
    expect(screen.getByText(/You picked/)).toHaveTextContent('You picked てんしゃ')
    expect(screen.getByText('Train')).toBeVisible()
    expect(screen.getByText(/on its own/i)).toBeVisible()
    await click('Next')
    expect(heading('Your level after step 1: beginner')).toHaveFocus()
    await click('Next: Find the mistake')
    expect(heading(/Find the mistake/)).toHaveFocus()
  })

  it('leaves out "You picked" after "Not sure"', async () => {
    render(<Started />)
    await click('Not sure')
    expect(screen.queryByText(/You picked/)).toBeNull()
    expect(screen.getByText('Train')).toBeVisible()
  })
})

/** The stones that are gold, from N5. */
const gold = () => [...document.querySelectorAll('.stone')].map((s) => s.matches('.goldst') && !!s.querySelector('.pt.m')).filter(Boolean).length
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const press = (name: string) => act(() => button(name).click())

describe('a level that turns gold', () => {
  const moved: Element[] = []
  const animate = vi.fn<Element['animate']>(function (this: Element) {
    moved.push(this)
    return {} as Animation
  })
  /** How many stones hopped: only a hop turns all the way around. */
  const hops = () => animate.mock.calls.filter(([frames]) => JSON.stringify(frames).includes('-360.00deg')).length
  beforeEach(() => {
    vi.useFakeTimers()
    animate.mockClear()
    moved.length = 0
    Object.assign(Element.prototype, { animate })
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    delete (Element.prototype as Partial<Element>).animate
  })
  /** Step 1, up to the second N5 word. */
  const second = () => {
    render(<Started />)
    press('でんしゃ')
    expect(gold()).toBe(0)
    wait(2000)
    press('がっこう')
  }

  it('hops 300 ms after the answer, once, and the question is quiet meanwhile', () => {
    second()
    wait(299)
    expect(gold()).toBe(0)
    expect(hops()).toBe(0)
    wait(1)
    expect(gold()).toBe(1)
    expect(hops()).toBe(1)
    for (const el of document.querySelectorAll('.qh, .answer')) expect(moved).toContain(el)
    // The next level's stone gets ready just before the question comes.
    const next = () => document.querySelector('.stone:nth-child(2) .pt')!
    wait(459)
    expect(next()).toHaveTextContent('心')
    wait(1)
    expect(next()).toHaveClass('ask')
    expect(next()).toHaveTextContent('台風')
    expect(moved).toContain(next())
    wait(119)
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('学校')
    wait(1)
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('台風')
    wait(3000)
    expect(gold()).toBe(1)
    expect(hops()).toBe(1)
  })

  it('is gold at once when they tap Next before it hops', () => {
    render(<Started />)
    press('Skip step 1')
    press('Skip step 2')
    press('I can read it')
    wait(100)
    expect(gold()).toBe(0)
    press('Next')
    expect(gold()).toBe(1)
    wait(3000)
    expect(gold()).toBe(1)
    expect(hops()).toBe(0)
  })

  it('only fades to gold for people who asked for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    second()
    wait(300)
    expect(gold()).toBe(1)
    expect(animate).toHaveBeenCalled()
    for (const [frames, options] of animate.mock.calls) {
      expect(JSON.stringify(frames)).not.toMatch(/translate|rotate|scale|backgroundPosition/)
      expect((options as KeyframeAnimationOptions).duration).toBeLessThanOrEqual(540)
    }
    wait(539)
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('学校')
    wait(1)
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('台風')
  })

  it('hops again for the same level after "Try again"', () => {
    const passN5 = () => {
      press('でんしゃ')
      wait(2000)
      press('がっこう')
      expect(gold()).toBe(0)
      animate.mockClear()
      wait(299)
      expect(gold()).toBe(0)
      expect(hops()).toBe(0)
      wait(1)
      expect(gold()).toBe(1)
      expect(hops()).toBe(1)
      wait(2000)
    }
    render(<Started />)
    passN5()
    for (const name of ['Skip step 1', 'Skip step 2', 'Not yet', 'Next', 'Try again']) press(name)
    passN5()
  })

  it('leaves no gold after "Try again"', () => {
    render(<Started />)
    for (const name of ['Skip step 1', 'Skip step 2', 'I can read it', 'Next', 'Not yet', 'Next']) press(name)
    expect(gold()).toBe(1)
    press('Try again')
    expect(gold()).toBe(0)
  })
})

describe('how each screen comes in', () => {
  type Move = { el: Element; frames: string; delay: number; duration: number }
  let moves: Move[] = []
  beforeEach(() => {
    vi.useFakeTimers()
    moves = []
    Object.assign(Element.prototype, {
      animate(this: Element, frames: Keyframe[], { delay = 0, duration }: KeyframeAnimationOptions) {
        moves.push({ el: this, frames: JSON.stringify(frames), delay: Number(delay), duration: Number(duration) })
        return {}
      },
    })
  })
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).animate
  })
  /** The parts that are set down from 12px above, with the time each one starts. */
  const landed = () => moves.filter((m) => m.frames.includes('-12px')).map((m) => [m.el.className || m.el.tagName, m.delay])
  const faded = () => moves.map((m) => m.el)

  it('doesn’t move the first question, which is there when the page opens on a phone', () => {
    render(<Started />)
    expect(moves).toEqual([])
  })

  it('fades in only the new words when the next word comes', () => {
    render(<Started />)
    press('でんしゃ')
    moves = []
    wait(300)
    expect(landed()).toEqual([])
    expect(faded()).toEqual([...document.querySelectorAll('.answer, .ask')])
    expect(moves.every((m) => m.duration === 120 && m.delay === 0)).toBe(true)
  })

  it('sets the answer down at once, and Next 60 ms later', () => {
    render(<Started />)
    press('Not sure')
    expect(landed()).toEqual([['card tc', 0], ['btn', 60]])
  })

  it('sets the parts of a new step and of the result down in turn, 60 ms apart', () => {
    render(<Started />)
    press('Skip step 1')
    expect(landed().map(([, delay]) => delay)).toEqual(landed().map((_, i) => i * 60))
    expect(landed()[0]).toEqual(['qh', 0])
    press('Skip step 2')
    press('Not yet')
    moves = []
    press('Next')
    expect(landed()).toEqual([['res', 0], ['card', 60], ['says', 120], ['btn2', 180]])
  })

  it('keeps the card of step 3 still: the meaning and the readings fade in, and Next lands', () => {
    render(<Started />)
    press('Skip step 1')
    press('Skip step 2')
    moves = []
    press('I can read it')
    expect(landed()).toEqual([['btn', 0]])
    expect(faded()).toEqual(expect.arrayContaining([...document.querySelectorAll('.card .en, .card rt')]))
  })

  it('only fades for people who asked for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    render(<Started />)
    press('Skip step 1')
    press('Not sure')
    expect(moves.length).toBeGreaterThan(0)
    for (const { frames, duration } of moves) {
      expect(frames).not.toMatch(/translate|scale|rotate/)
      expect(duration).toBeLessThanOrEqual(160)
    }
  })
})

describe('a kanji level far above the rest', () => {
  beforeEach(() => void vi.useFakeTimers())
  const kanjiToN2 = () => {
    render(<Started />)
    for (const { right } of WORDS.slice(0, 4).flat()) {
      press(right)
      // The hold, the hop, and the moment without taps.
      wait(300)
      wait(580)
      wait(250)
    }
    press('Not sure')
    press('Next')
    expect(heading('Your level after step 1: about N2')).toBeInTheDocument()
    press('Next: Find the mistake')
  }

  it('says it’s the kanji, and where their grammar is', () => {
    kanjiToN2()
    for (let level = 0; level < 4; level++) {
      press('Not sure')
      press('Next')
    }
    expect(heading('Your kanji level after step 2: about N2')).toBeInTheDocument()
    press('Next: Can you read the sentence?')
    press('Not yet')
    press('Next')
    expect(heading('Your kanji level is about N2')).toBeInTheDocument()
    expect(screen.getByText('You can start with N1 kanji')).toBeInTheDocument()
    expect(screen.getByText('Your grammar is closer to N5.')).toBeInTheDocument()
    expect(screen.queryByText(/your lessons start at your level/)).toBeNull()
  })

  it('says "sentences" when they skipped step 2', () => {
    kanjiToN2()
    press('Skip step 2')
    press('Not yet')
    press('Next')
    expect(heading('Your kanji level is about N2')).toBeInTheDocument()
    expect(screen.getByText('With sentences, you’re closer to N5.')).toBeInTheDocument()
  })
})

describe('step 2 on screen', () => {
  const open = async () => {
    render(<Started />)
    await click('Skip step 1')
  }

  it('shows the English and the pieces to tap', async () => {
    await open()
    expect(screen.getByText('Step 2 of 3')).toBeVisible()
    expect(screen.getByText(MISTAKES[0].meaning)).toBeVisible()
    expect(button('Back to step 1')).toHaveTextContent('Back')
  })

  /** The card's rows: each title and the text beside it, without readings. */
  const rows = () =>
    [...document.querySelectorAll('.ap h3')].map((h) => [h.textContent, h.nextElementSibling ? bare(h.nextElementSibling) : ''])
  const underlined = () => [...document.querySelectorAll('.gsl .hl')].map((el) => bare(el))

  it('shows the right answer, Say over Not and how to use it when they found the mistake', async () => {
    await open()
    await tapPiece(0, 5)
    expect(within(heading(/Right answer/)).getByRole('img', { name: 'Right' })).toBeVisible()
    expect(rows()).toEqual([
      ['Right answer', 'SayおもしろかったですNotおもしろいでした'],
      ['How to use', bare(document.querySelector('.ap .why')!)],
    ])
    expect(underlined()).toEqual(['かったです', 'いでした'])
    expect(document.querySelector('.ap .why')).toHaveTextContent(/い-\u2060adjectives change their own ending/)
    // The old card's lines are gone.
    expect(screen.queryByText(/The mistake:|It should be|You tapped/)).toBeNull()
  })

  it('adds their answer, with no comma at its end, when they tapped another piece', async () => {
    await open()
    await tapPiece(0, 0)
    expect(screen.queryByRole('img', { name: 'Right' })).toBeNull()
    expect(rows().map(([title]) => title)).toEqual(['Right answer', 'Your answer', 'How to use'])
    expect(rows()[1][1]).toBe('きのう')
  })

  it('shows the right answer and how to use it after Not sure', async () => {
    await open()
    await click('Not sure')
    expect(screen.queryByRole('img', { name: 'Right' })).toBeNull()
    expect(rows().map(([title]) => title)).toEqual(['Right answer', 'How to use'])
  })

  it('breaks Say and Not only between phrases', async () => {
    render(<Started />)
    await click('Skip step 1')
    for (let level = 0; level < 3; level++) await tapPiece(level, MISTAKES[level].mistake).then(() => click('Next'))
    await tapPiece(3, 3)
    const phrases = [...document.querySelectorAll('.gsl .gj')].map((line) => [...line.querySelectorAll(':scope > .nb')].map(bare))
    expect(phrases).toEqual([
      ['中止せざるを', '得なかった'],
      ['中止しざるを', '得なかった'],
    ])
    expect(underlined()).toEqual(['せ', 'し'])
  })
})

describe('step 3 and the result on screen', () => {
  const open = async () => {
    render(<Started />)
    await click('Skip step 1')
    await click('Skip step 2')
  }

  it('hides the meaning until they answer', async () => {
    await open()
    expect(heading(/Can you read the sentence\?/)).toBeVisible()
    expect(screen.queryByText(/The train isn’t coming/)).toBeNull()
    expect(document.querySelector('rt')).not.toBeVisible()
    expect(screen.queryByRole('button', { name: /^Skip|^Not sure/ })).toBeNull()
    await click('I can read it')
    expect(screen.getByText(/The train isn’t coming/)).toBeVisible()
    expect(document.querySelector('rt')).toBeVisible()
  })

  it('ends with the level, where to start, and "Try again" as the second button', async () => {
    await open()
    await click('I can read it')
    await click('Next')
    await click('Not yet')
    await click('Next')
    expect(heading('Your level is about N5')).toHaveFocus()
    expect(screen.getByText('You can start with N4')).toBeVisible()
    expect(screen.getByText('+162')).toBeVisible()
    expect(button('Try again')).toHaveClass('btn2')
    expect(screen.queryByRole('button', { name: 'Start again' })).toBeNull()
    await click('Try again')
    expect(heading(/Read the kanji/)).toHaveFocus()
  })

  it('says they’re a beginner when nothing was read', async () => {
    await open()
    await click('Not yet')
    await click('Next')
    expect(heading('You’re a beginner')).toBeVisible()
    // “kana or N5” stays on one line.
    expect(screen.getByText('You can start with kana or N5').textContent).toBe('You can start with kana\u00a0or\u00a0N5')
    expect(screen.getByText('+76')).toBeVisible()
  })
})
