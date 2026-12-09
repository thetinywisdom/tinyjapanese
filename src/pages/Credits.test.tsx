import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import tatoeba from '@/content/data/tatoeba-contributors.json'
import Credits from './Credits'

function renderCredits() {
  render(
    <MemoryRouter>
      <Credits />
    </MemoryRouter>,
  )
}

test('credits every source, font and library, each with its licence linked', () => {
  renderCredits()
  const sources = ['JMdict', 'KANJIDIC2', 'KRADFILE', 'JmdictFurigana', 'Tanaka Corpus', 'Tatoeba', 'KanjiVG', 'JLPT Resources', 'yomichan-jlpt-vocab', 'Zen Maru Gothic', 'Allo', 'Inter']
  for (const name of sources) {
    const a = screen.getByRole('link', { name })
    expect(a).toHaveAttribute('href', expect.stringMatching(/^https?:\/\//))
    // Each row carries its licence.
    expect(within(a.closest('li')!).getByRole('link', { name: /^(CC BY|SIL OFL)/ })).toBeInTheDocument()
  }
  for (const group of ['Dictionary and kanji data', 'Example sentences', 'Stroke order', 'JLPT levels', 'Fonts', 'Open-source software'])
    expect(screen.getByRole('heading', { name: group })).toBeInTheDocument()
})

test('meets the EDRDG, Tatoeba, KanjiVG and font licences’ own asks', () => {
  renderCredits()
  // EDRDG: link the licence itself, and claim no endorsement.
  expect(screen.getByRole('link', { name: 'EDRDG licence' })).toHaveAttribute('href', 'https://www.edrdg.org/edrdg/licence.html')
  expect(screen.getByText(/endorsed by EDRDG/)).toBeInTheDocument()
  // Tatoeba: every contributor is named, and orphan sentences are said to be so.
  expect(screen.getByText(`Tatoeba contributors (${tatoeba.contributors.length})`)).toBeInTheDocument()
  expect(screen.getByText(/arnab/)).toBeInTheDocument()
  expect(screen.getByText(/have no recorded author/)).toBeInTheDocument()
  // KanjiVG's copyright line, and the OFL files we ship.
  expect(screen.getByText('Copyright © 2009–2026 Ulrich Apel')).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'Licence file' }).map((a) => a.getAttribute('href'))).toEqual(
    expect.arrayContaining([expect.stringMatching(/fonts\/OFL\.txt$/), expect.stringMatching(/fonts\/OFL-Allo\.txt$/)]),
  )
  // The libraries' notices, and our own data under CC BY-SA 4.0.
  expect(screen.getByRole('link', { name: 'Third-party licences' })).toHaveAttribute('href', expect.stringMatching(/third-party-licences\.txt$/))
  expect(screen.getByRole('link', { name: 'see the data' })).toHaveAttribute('href', 'https://github.com/thetinywisdom/tinyjapanese/tree/main/src/content/data')
})

test('Tatoeba contributors are listed once each and sorted', () => {
  const names = tatoeba.contributors
  expect(new Set(names).size).toBe(names.length)
  expect([...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))).toEqual(names)
})
