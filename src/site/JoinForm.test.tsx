import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { JoinForm } from './JoinForm'
import { useSignup } from './useSignup'

let answer: (r: Response) => void
const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(() => new Promise<Response>((resolve) => (answer = resolve)))
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** The page has the form twice, at the top and at the end. */
function Both({ phone = false }: { phone?: boolean }) {
  const signup = useSignup()
  return (
    <>
      <div data-testid="top">
        <JoinForm signup={signup} place="top" phone={phone} />
      </div>
      <div data-testid="end">
        <JoinForm signup={signup} place="end" phone={phone} />
      </div>
    </>
  )
}
const at = (place: 'top' | 'end') => within(screen.getByTestId(place))
const field = (place: 'top' | 'end' = 'top') => at(place).getByRole('textbox', { name: 'Your email' })
const join = (place: 'top' | 'end' = 'top') => at(place).getByRole('button', { name: 'Join the waitlist' })

describe('JoinForm', () => {
  it('asks for an email and nothing else', () => {
    render(<Both />)
    expect(at('top').getAllByRole('textbox')).toEqual([field()])
    expect(field()).toHaveAttribute('type', 'email')
    expect(field()).toHaveAttribute('autocomplete', 'email')
    expect(field()).toHaveAttribute('placeholder', 'Your email')
  })

  it('says which emails people get: under the form on desktop', () => {
    render(<Both />)
    for (const place of ['top', 'end'] as const) {
      expect(at(place).getByText('You can’t download the app yet. Nobimichi will email you a beta invite, short updates about the beta, and news about paid plans.')).toBeVisible()
      expect(at(place).queryByText(/special offer/)).toBeNull()
    }
  })

  it('says which emails people get: above the field on a phone, with a shorter button', () => {
    render(<Both phone />)
    for (const place of ['top', 'end'] as const) {
      const line = at(place).getByText('Nobimichi will email you a beta invite, short updates and one special offer.')
      expect(line.compareDocumentPosition(field(place)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(at(place).getByRole('button', { name: 'Join waitlist' })).toBeVisible()
      expect(at(place).queryByText(/can’t download the app yet/)).toBeNull()
    }
  })

  it('never offers 40% at the sign-up', () => {
    for (const phone of [false, true]) {
      render(<Both phone={phone} />)
      expect(document.body).not.toHaveTextContent('40')
      cleanup()
    }
  })

  it('asks for an email when the field is empty, and sends nothing', async () => {
    render(<Both />)
    await userEvent.click(join())
    expect(at('top').getByRole('status')).toHaveTextContent('Type your email to join the waitlist.')
    expect(field()).toHaveFocus()
    expect(field()).toBeInvalid()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('says when an email doesn’t look complete, and keeps it', async () => {
    render(<Both />)
    await userEvent.type(field(), 'name@example')
    await userEvent.click(join())
    expect(at('top').getByRole('status')).toHaveTextContent('This email doesn’t look complete. It should look like name@example.com.')
    expect(field()).toHaveValue('name@example')
    expect(field()).toHaveAccessibleDescription(/doesn’t look complete/)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows a message only at the form they used', async () => {
    render(<Both />)
    await userEvent.click(join('end'))
    expect(at('end').getByRole('status')).toHaveTextContent('Type your email')
    expect(at('top').getByRole('status')).toBeEmptyDOMElement()
    expect(field('end')).toHaveFocus()
    expect(field('top')).toHaveAttribute('aria-invalid', 'false')
  })

  it('takes the message away as soon as they type again', async () => {
    render(<Both />)
    await userEvent.click(join())
    await userEvent.type(field(), 'n')
    expect(at('top').getByRole('status')).toBeEmptyDOMElement()
    expect(field()).toHaveAttribute('aria-invalid', 'false')
  })

  it('keeps one email for both forms', async () => {
    render(<Both />)
    await userEvent.type(field('top'), 'name@example.com')
    expect(field('end')).toHaveValue('name@example.com')
  })

  it('shows "Joining…" while it sends, and sends once', async () => {
    render(<Both />)
    await userEvent.type(field(), 'name@example.com{Enter}')
    const button = at('top').getByRole('button', { name: 'Joining…' })
    await userEvent.click(button)
    await userEvent.click(at('end').getByRole('button', { name: 'Joining…' }))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ email: 'name@example.com', website: '' })
  })

  it('passes on the hidden field that only scripts fill', async () => {
    render(<Both />)
    const trap = screen.getByTestId('end').querySelector<HTMLInputElement>('input[name=website]')!
    expect(trap).not.toBeVisible()
    trap.value = 'https://spam.example'
    await userEvent.type(field('end'), 'name@example.com{Enter}')
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).website).toBe('https://spam.example')
  })

  it('says when the email didn’t arrive, keeps it, and can try again', async () => {
    render(<Both />)
    await userEvent.type(field(), 'name@example.com{Enter}')
    answer(new Response('{"ok":false}', { status: 502 }))
    expect(await at('top').findByText('Nobimichi didn’t get your email address')).toBeVisible()
    expect(at('top').getByRole('status')).toHaveTextContent('Check your internet, wait a minute, then try again. If it still doesn’t work, write to support@nobimichi.com.')
    expect(at('top').getByRole('link', { name: 'support@nobimichi.com' })).toHaveAttribute('href', 'mailto:support@nobimichi.com')
    expect(at('end').getByRole('status')).toBeEmptyDOMElement()
    expect(field()).toHaveValue('name@example.com')
    expect(field()).toBeValid()
    await userEvent.click(join())
    answer(new Response('{"ok":true,"pass":"p.1"}'))
    expect(await at('top').findByRole('heading', { name: 'Which phone do you use?' })).toBeVisible()
  })
  it('says the true reason when too many people sign up at once, keeps the email, and can try again', async () => {
    render(<Both />)
    await userEvent.type(field(), 'name@example.com{Enter}')
    answer(new Response('{"ok":false}', { status: 429 }))
    expect(await at('top').findByText('You’re not on the waitlist yet')).toBeVisible()
    expect(at('top').getByRole('status')).toHaveTextContent('Sorry, too many people pressed the button at the same time. Please wait 1 minute, then press the button again.')
    expect(at('top').getByRole('status')).not.toHaveTextContent('internet')
    expect(at('end').getByRole('status')).toBeEmptyDOMElement()
    expect(field()).toHaveValue('name@example.com')
    await userEvent.click(join())
    answer(new Response('{"ok":true,"pass":"p.1"}'))
    expect(await at('top').findByRole('heading', { name: 'Which phone do you use?' })).toBeVisible()
  })
})

describe('after the email: "Which phone do you use?"', () => {
  const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101'
  const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP4A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 357.0.0.25.101'
  const on = (userAgent: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
  afterEach(() => vi.restoreAllMocks())

  const phone = (name: 'iPhone' | 'Android', place: 'top' | 'end' = 'top') => at(place).getByRole('radio', { name })
  const send = (place: 'top' | 'end' = 'top') => at(place).getByRole('button', { name: 'Send my answer' })
  const IPHONE_DONE = 'Nobimichi will email you an invite when the beta is ready for you. You won’t get an email before then.'
  const ANDROID_DONE = 'The iPhone app comes first. Nobimichi will email you when there’s an Android version to try. There’s no date for it yet.'
  async function joined(place: 'top' | 'end' = 'top') {
    render(<Both />)
    await userEvent.type(field(place), ' name@example.com {Enter}')
    answer(new Response('{"ok":true,"pass":"p.1"}'))
    return at(place).findByRole('heading', { name: 'Which phone do you use?' })
  }

  it('comes in place of both forms, says first that they’re on the waitlist, and moves to the form they used', async () => {
    const title = await joined('end')
    const ask = title.parentElement!
    expect(ask).toHaveFocus()
    expect(ask).toHaveTextContent('You’re on the waitlist. One last question:Which phone do you use?')
    expect(at('top').getByRole('heading', { name: 'Which phone do you use?' })).toBeVisible()
    expect(at('end').getByRole('radiogroup', { name: 'Which phone do you use?' })).toBeVisible()
    // The email form only keeps its room.
    expect(document.querySelectorAll('.step1[inert]')).toHaveLength(2)
  })

  it.each([
    ['an iPhone', IPHONE, 'iPhone'],
    ['an Android phone', ANDROID, 'Android'],
  ])('has their own phone chosen already on %s, and sends nothing for that', async (_, agent, name) => {
    on(agent)
    await joined()
    for (const place of ['top', 'end'] as const) expect(at(place).getAllByRole('radio', { checked: true }).map((r) => r.textContent)).toEqual([name])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ email: 'name@example.com', website: '' })
  })

  it.each([
    ['a Mac, or an iPad, which says it’s a Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'],
    ['an older iPad', 'Mozilla/5.0 (iPad; CPU OS 12_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'],
    ['an Android tablet', 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'],
    ['Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'],
  ])('has none chosen on %s', async (_, agent) => {
    on(agent)
    await joined()
    expect(screen.queryAllByRole('radio', { checked: true })).toEqual([])
  })

  it('sends the phone they chose with the email and its pass, once', async () => {
    on(IPHONE)
    await joined()
    await userEvent.click(phone('Android'))
    expect(phone('iPhone')).not.toBeChecked()
    await userEvent.click(send())
    const button = at('top').getByRole('button', { name: 'Sending…' })
    await userEvent.click(button)
    await userEvent.click(phone('iPhone'))
    expect(phone('Android')).toBeChecked()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/phone')
    expect(JSON.parse(init.body)).toEqual({ email: 'name@example.com', phone: 'android', pass: 'p.1' })
  })

  it.each([
    ['iPhone', IPHONE_DONE],
    ['Android', ANDROID_DONE],
  ] as const)('ends with a thank-you for %s', async (name, text) => {
    await joined('end')
    await userEvent.click(phone(name, 'end'))
    await userEvent.click(send('end'))
    answer(new Response('{"ok":true}'))
    const title = await at('end').findByRole('heading', { name: 'Thanks for joining' })
    expect(title.closest('.joined')).toHaveFocus()
    expect(at('end').getByText(text)).toBeVisible()
    expect(at('top').getByText(text)).toBeVisible()
    expect(screen.queryByRole('radio')).toBeNull()
  })

  it('has a check on the chosen phone, which only comes in with its movement when they choose it', async () => {
    on(IPHONE)
    await joined()
    const checks = () => at('top').getAllByRole('radio').map((r) => r.querySelector('.check')?.className ?? '')
    expect(checks()).toEqual(['check', ''])
    await userEvent.click(phone('iPhone'))
    expect(checks()).toEqual(['check', ''])
    await userEvent.click(phone('Android'))
    expect(checks()).toEqual(['', 'check set'])
    expect(phone('Android')).toHaveAccessibleName('Android')
  })

  it('asks them to choose when none is chosen, and sends nothing', async () => {
    await joined()
    await userEvent.click(send())
    expect(at('top').getByText('Choose iPhone or Android.')).toBeVisible()
    expect(at('end').queryByText('Choose iPhone or Android.')).toBeNull()
    expect(phone('iPhone')).toHaveFocus()
    expect(at('top').getByRole('radiogroup')).toHaveAccessibleDescription('Choose iPhone or Android.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await userEvent.click(phone('Android'))
    expect(screen.queryByText('Choose iPhone or Android.')).toBeNull()
  })

  it('can be answered at the other form, and doesn’t move them while it sends', async () => {
    await joined('top')
    await userEvent.click(phone('Android', 'end'))
    await userEvent.click(send('end'))
    expect(at('end').getByRole('button', { name: 'Sending…' })).toHaveFocus()
    answer(new Response('{"ok":true}'))
    const title = await at('end').findByRole('heading', { name: 'Thanks for joining' })
    expect(title.closest('.joined')).toHaveFocus()
  })

  it('works with the arrow keys, like any choice of one', async () => {
    await joined()
    await userEvent.tab()
    expect(phone('iPhone')).toHaveFocus()
    expect(phone('iPhone')).not.toBeChecked()
    await userEvent.keyboard('{ArrowRight}')
    expect(phone('Android')).toHaveFocus()
    expect(phone('Android')).toBeChecked()
    await userEvent.keyboard('{ArrowLeft}')
    expect(phone('iPhone')).toBeChecked()
    await userEvent.tab()
    expect(send()).toHaveFocus()
  })

  it('ends the same way when the answer can’t be saved: it tries again by itself, and they’re on the list', async () => {
    await joined()
    await userEvent.click(phone('Android'))
    fetchMock.mockImplementation(async () => Promise.reject(new TypeError('offline')))
    await userEvent.click(send())
    expect(await at('top').findByRole('heading', { name: 'Thanks for joining' })).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(document.body).not.toHaveTextContent(/didn’t|wrong|try again/)
  })
})
