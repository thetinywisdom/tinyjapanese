import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useReducer } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LevelCheck } from './LevelCheck'
import { FIRST, next } from './rules'
import { MISTAKES } from './content'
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
    act(() => vi.advanceTimersByTime(1400))
    expect(bare(document.querySelector('.only[lang=ja]')!)).toBe('学校')
    expect(heading(/Read the kanji/)).toHaveFocus()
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

  it('shows the mistake and the right one when they found it', async () => {
    await open()
    await tapPiece(0, 5)
    expect(screen.queryByText(/You tapped/)).toBeNull()
    expect(screen.getByRole('img', { name: 'Right' })).toBeVisible()
    expect(bare(screen.getByText(/The mistake:/))).toBe('The mistake: おもしろいでした。')
    expect(bare(screen.getByText(/^It should be/))).toBe('It should be おもしろかったです。')
  })

  it('adds what they tapped when it was another piece', async () => {
    await open()
    await tapPiece(0, 1)
    expect(bare(screen.getByText(/You tapped/))).toBe('You tapped 友達と')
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

  it('ends with the level, where to start, and "Start again"', async () => {
    await open()
    await click('I can read it')
    await click('Next')
    await click('Not yet')
    await click('Next')
    expect(heading('Your level is about N5')).toHaveFocus()
    expect(screen.getByText('You can start with N4')).toBeVisible()
    expect(screen.getByText('+162')).toBeVisible()
    await click('Start again')
    expect(heading(/Read the kanji/)).toHaveFocus()
  })

  it('says they’re a beginner when nothing was read', async () => {
    await open()
    await click('Not yet')
    await click('Next')
    expect(heading('You’re a beginner')).toBeVisible()
    expect(screen.getByText('You can start with kana or N5')).toBeVisible()
    expect(screen.getByText('+76')).toBeVisible()
  })
})
