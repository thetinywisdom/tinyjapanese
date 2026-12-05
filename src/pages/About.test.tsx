import { render, screen } from '@testing-library/react'
import About from './About'

test('credits every data source and typeface with its licence', () => {
  render(<About />)
  for (const name of ['JMdict', 'KANJIDIC2', 'KRADFILE', 'Tanaka Corpus', 'Tatoeba', 'KanjiVG', 'Zen Maru Gothic', 'Nunito'])
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', expect.stringMatching(/^https:\/\//))
  expect(screen.getAllByRole('link', { name: 'CC BY-SA 4.0' }).length).toBeGreaterThanOrEqual(4)
  expect(screen.getByRole('link', { name: 'CC BY-SA 3.0' })).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'SIL OFL 1.1' })).toHaveLength(2)
})
