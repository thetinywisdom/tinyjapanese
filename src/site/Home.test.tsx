import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Home } from './Home'

function open(phone: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('width') && phone, addEventListener() {}, removeEventListener() {} }))
  render(<Home />)
}

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  return () => {
    cleanup()
    vi.unstubAllGlobals()
  }
})

const button = (name: string) => screen.getByRole('button', { name })
const fields = () => screen.getAllByRole('textbox', { name: 'Your email' })
const check = () => within(screen.getByRole('region', { name: 'Find your level' }))

describe('Home on a computer', () => {
  it('opens with what Nobimichi is, the sign-up and the level check', () => {
    open(false)
    expect(screen.getByRole('heading', { level: 1, name: 'Japanese is hard. This makes it easier.' })).toBeVisible()
    expect(screen.getByText('An iOS and Android app', { exact: false, selector: '.what' })).toHaveTextContent(/^An iOS and Android app for learning Japanese$/)
    expect(check().getByRole('heading', { name: 'Find your level' })).toBeVisible()
    expect(check().getByText('Do you want to know how much Japanese you can read?')).toBeVisible()
    expect(screen.queryByText('Step 1 of 3')).toBeNull()
  })

  // For the first weeks after the rename.
  it('says under the first sign-up that Komichi is now Nobimichi, and what the name means', () => {
    open(false)
    const top = within(screen.getByRole('region', { name: 'Nobimichi' }))
    const notice = top.getByText('Komichi is now Nobimichi.').closest('p')!
    expect(notice).toHaveTextContent('Komichi is now Nobimichi. If you joined the waitlist, you’re still on it.The name Nobimichi (のびみち) is made from two Japanese words: のび (nobi), growth, and みち (michi), path.')
    expect(top.getByText('Komichi is now Nobimichi.').tagName).toBe('B')
    expect([...notice.querySelectorAll('[lang=ja]')].map((el) => el.textContent)).toEqual(['のびみち', 'のび', 'みち'])
    expect(notice.previousElementSibling).toHaveClass('join')
  })

  it('starts step 1 on "Find my level"', async () => {
    open(false)
    await userEvent.click(button('Find my level'))
    expect(screen.getByRole('heading', { name: /Read the kanji/ })).toHaveFocus()
    expect(screen.getByText('Step 1 of 3')).toBeVisible()
  })

  it('has "Find my level" as its one button, and no "Not now"', () => {
    open(false)
    expect(check().getAllByRole('button').map((b) => b.textContent)).toEqual(['Find my level'])
    expect(screen.queryByRole('button', { name: 'Not now' })).toBeNull()
  })

  for (const [part, find] of [
    ['a stone', () => document.querySelector('.stair .stone')!],
    ['the title', () => check().getByRole('heading', { name: 'Find your level' })],
    ['an empty part of its screen', () => document.querySelector('.quiz .lsn')!],
  ] as const) {
    it(`starts step 1 on a tap on ${part}`, async () => {
      open(false)
      await userEvent.click(find())
      expect(screen.getByRole('heading', { name: /Read the kanji/ })).toHaveFocus()
      expect(screen.getByText('Step 1 of 3')).toBeVisible()
    })
  }

  it('starts step 1 from the keyboard on "Find my level"', async () => {
    open(false)
    button('Find my level').focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: /Read the kanji/ })).toHaveFocus()
  })

  it('takes a tap on the question as an answer once step 1 runs, and starts nothing again', async () => {
    open(false)
    await userEvent.click(button('Find my level'))
    await userEvent.click(document.querySelector('.quiz .lsn')!)
    expect(screen.getByText('Step 1 of 3')).toBeVisible()
    expect(document.querySelector('.quiz .lsn')).not.toHaveClass('tostart')
  })

  it('starts step 1 on the arrow too, and then the arrow is gone', async () => {
    open(false)
    await userEvent.click(button('Try the level check'))
    expect(screen.getByRole('heading', { name: /Read the kanji/ })).toHaveFocus()
    expect(screen.getByText('Step 1 of 3')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Try the level check' })).toBeNull()
  })

  it('has no arrow after "Find my level"', async () => {
    for (const name of ['Find my level']) {
      open(false)
      await userEvent.click(button(name))
      expect(screen.queryByRole('button', { name: 'Try the level check' })).toBeNull()
      cleanup()
    }
  })

  it('ends with the beta, what it needs, and a second form', () => {
    open(false)
    const end = within(screen.getByRole('region', { name: 'Get an invite to the Nobimichi beta' }))
    expect(end.getByText('The beta is free. On iPhone, it needs iOS 18 or later.')).toBeVisible()
    expect(end.getByRole('textbox', { name: 'Your email' })).toBeVisible()
  })

  it('goes from the features to the second form, until they’ve joined', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"ok":true}')))
    open(false)
    const features = within(screen.getByRole('region', { name: 'What’s in the app' }))
    await userEvent.click(features.getByRole('button', { name: 'Join the waitlist' }))
    expect(fields()[1]).toHaveFocus()
    await userEvent.keyboard('name@example.com{Enter}')
    expect(await screen.findAllByRole('heading', { name: 'Which phone do you use?' })).toHaveLength(2)
    expect(features.queryByRole('button', { name: 'Join the waitlist' })).toBeNull()
  })

  it('keeps the level check where it was after they join', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"ok":true}')))
    open(false)
    await userEvent.click(button('Find my level'))
    await userEvent.click(button('Skip step 1'))
    await userEvent.type(fields()[0], 'name@example.com{Enter}')
    expect(await screen.findAllByRole('heading', { name: 'Which phone do you use?' })).toHaveLength(2)
    expect(screen.getByText('Step 2 of 3')).toBeVisible()
  })

  it('has Privacy, Terms of use, Support and Credits at the end, in that order', () => {
    open(false)
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/')
    expect(screen.getByRole('link', { name: 'Terms of use' })).toHaveAttribute('href', '/terms/')
    expect(screen.getByRole('link', { name: 'Support' })).toHaveAttribute('href', '/support/')
    expect(screen.getByRole('link', { name: 'Credits' })).toHaveAttribute('href', '/credits/')
    const foot = screen.getByRole('link', { name: 'Privacy' }).closest('footer')!
    expect([...foot.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/privacy/', '/terms/', '/support/', '/credits/'])
  })
})

describe('Home on a phone', () => {
  it('has the level check at its first question from the start, and doesn’t take the focus', () => {
    open(true)
    // The line under the headline says in full what this is, on a phone too.
    expect(screen.getByText('An iOS and Android app', { exact: false, selector: '.what' })).toHaveTextContent(/^An iOS and Android app for learning Japanese$/)
    expect(screen.getByText('Step 1 of 3')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Find my level' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Try the level check' })).toBeNull()
    expect(document.body).toHaveFocus()
  })

  it('has the shorter words at the end', () => {
    open(true)
    expect(screen.getByText('It’s free. On iPhone, it needs iOS 18 or later.')).toBeVisible()
    expect(screen.queryByText(/The beta is free/)).toBeNull()
  })

  it('goes to each part with its button', async () => {
    open(true)
    // The first "Find your level" is the way there. The second is the first name in the list of features.
    await userEvent.click(screen.getAllByRole('button', { name: 'Find your level' })[0])
    expect(screen.getByRole('region', { name: 'Find your level' })).toHaveFocus()
    await userEvent.click(button('What’s in the app'))
    expect(screen.getByRole('region', { name: 'What’s in the app' })).toHaveFocus()
    expect(window.scrollTo).toHaveBeenCalledTimes(2)
  })

  it('goes from the result to the form beside it on a computer, with the words of the form’s own button', async () => {
    open(false)
    await userEvent.click(button('Find my level'))
    await userEvent.click(button('Skip step 1'))
    await userEvent.click(button('Skip step 2'))
    await userEvent.click(button('Not yet'))
    await userEvent.click(button('Next'))
    await userEvent.click(check().getByRole('button', { name: 'Join the waitlist' }))
    expect(fields()[0]).toHaveFocus()
  })

  it('goes from the result back to the form at the top', async () => {
    open(true)
    await userEvent.click(button('Skip step 1'))
    await userEvent.click(button('Skip step 2'))
    await userEvent.click(button('Not yet'))
    await userEvent.click(button('Next'))
    expect(check().getByText('In the app, your lessons start at your level.')).toBeVisible()
    await userEvent.click(check().getByRole('button', { name: 'Join waitlist' }))
    expect(fields()[0]).toHaveFocus()
  })
})
