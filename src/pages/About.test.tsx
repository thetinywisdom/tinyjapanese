import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import About from './About'

test('credits every data source and typeface with its licence', () => {
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  )
  for (const name of ['JMdict', 'KANJIDIC2', 'KRADFILE', 'Tanaka Corpus', 'Tatoeba', 'JmdictFurigana', 'JLPT word lists', 'KanjiVG', 'Zen Maru Gothic', 'Allo'])
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', expect.stringMatching(/^https:\/\//))
  expect(screen.getAllByRole('link', { name: 'CC BY-SA 4.0' }).length).toBeGreaterThanOrEqual(4)
  expect(screen.getByRole('link', { name: 'CC BY-SA 3.0' })).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'SIL OFL 1.1' })).toHaveLength(2)
})
