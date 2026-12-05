import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { UpdatePrompt } from './UpdatePrompt'

test('renders nothing when no update is waiting', () => {
  const { container } = render(<UpdatePrompt needRefresh={false} onReload={() => {}} onDismiss={() => {}} />)
  expect(container).toBeEmptyDOMElement()
})

test('offers Reload and Not now when an update is waiting', async () => {
  const onReload = vi.fn()
  const onDismiss = vi.fn()
  render(<UpdatePrompt needRefresh onReload={onReload} onDismiss={onDismiss} />)
  expect(screen.getByRole('status')).toHaveTextContent('A new version is ready')
  await userEvent.click(screen.getByRole('button', { name: 'Reload' }))
  expect(onReload).toHaveBeenCalledOnce()
  await userEvent.click(screen.getByRole('button', { name: 'Not now' }))
  expect(onDismiss).toHaveBeenCalledOnce()
})
