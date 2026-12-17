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
      expect(at(place).getByText('You can’t download the app yet. Komichi will email you a beta invite, short updates about the beta, and news about paid plans.')).toBeVisible()
      expect(at(place).queryByText(/special offer/)).toBeNull()
    }
  })

  it('says which emails people get: above the field on a phone, with a shorter button', () => {
    render(<Both phone />)
    for (const place of ['top', 'end'] as const) {
      const line = at(place).getByText('Komichi will email you a beta invite, short updates and one special offer.')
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

  it('shows the thank-you in place of both forms, and moves to the one they used', async () => {
    render(<Both />)
    await userEvent.type(field('end'), 'name@example.com{Enter}')
    answer(new Response('{"ok":true}'))
    expect(await at('end').findByRole('heading', { name: 'You’re on the waitlist' })).toHaveFocus()
    expect(at('top').getByRole('heading', { name: 'You’re on the waitlist' })).toBeVisible()
    expect(at('end').getByText('Komichi will email you an invite when the beta is ready for you. You won’t get an email before then.')).toBeVisible()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('says when the email didn’t arrive, keeps it, and can try again', async () => {
    render(<Both />)
    await userEvent.type(field(), 'name@example.com{Enter}')
    answer(new Response('{"ok":false}', { status: 502 }))
    expect(await at('top').findByText('Komichi didn’t get your email address')).toBeVisible()
    expect(at('top').getByRole('status')).toHaveTextContent('Check your internet, wait a minute, then try again. If it still doesn’t work, write to support@getkomichi.com.')
    expect(at('top').getByRole('link', { name: 'support@getkomichi.com' })).toHaveAttribute('href', 'mailto:support@getkomichi.com')
    expect(at('end').getByRole('status')).toBeEmptyDOMElement()
    expect(field()).toHaveValue('name@example.com')
    expect(field()).toBeValid()
    await userEvent.click(join())
    answer(new Response('{"ok":true}'))
    expect(await at('top').findByRole('heading', { name: 'You’re on the waitlist' })).toBeVisible()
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
    answer(new Response('{"ok":true}'))
    expect(await at('top').findByRole('heading', { name: 'You’re on the waitlist' })).toBeVisible()
  })
})
