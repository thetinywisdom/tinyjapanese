import type { ReactNode } from 'react'
import { BackLink } from '@/components/BackLink'
import { Group, RowCard } from '@/components/GroupedList'
import tatoeba from '@/content/data/tatoeba-contributors.json'
import { cn } from '@/lib/utils'

/*
 * Every source, typeface and library Komichi uses, credited the way each licence asks.
 * EDRDG asks for a separate screen reached from a menu (About), linking its licence and each project page;
 * Tatoeba asks us to name each sentence's author; CC BY-SA and OFL ask for the licence beside the credit.
 * Copy is the Writer's; the "used for" lines reuse CREDITS.md until the Writer checks them.
 */

const LICENCES = {
  'by-sa-4': { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  'by-sa-3': { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'by-4': { name: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
  'by-2-fr': { name: 'CC BY 2.0 FR', href: 'https://creativecommons.org/licenses/by/2.0/fr/' },
  ofl: { name: 'SIL OFL 1.1', href: 'https://openfontlicense.org/' },
} as const

type Licence = keyof typeof LICENCES
interface Source {
  name: string
  /** The source's own page. Left out where the only page is on a host we don't link to. */
  href?: string
  by: string
  use: string
  licence: Licence
  /** A second link for the licence, such as the licence file we ship. */
  licenceFile?: { label: string; href: string }
}

const base = import.meta.env.BASE_URL
const EDRDG = 'Electronic Dictionary Research and Development Group (EDRDG)'
const EDRDG_LICENCE = 'https://www.edrdg.org/edrdg/licence.html'
export const DATA_FOLDER = 'https://github.com/thetinywisdom/tinyjapanese/tree/main/src/content/data'

export const GROUPS: { label: string; id: string; sources: Source[] }[] = [
  {
    label: 'Dictionary and kanji data',
    id: 'dictionary',
    sources: [
      { name: 'JMdict', href: 'https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project', by: EDRDG, use: 'Word meanings and readings, and the example words for kana', licence: 'by-sa-4' },
      { name: 'KANJIDIC2', href: 'https://www.edrdg.org/wiki/index.php/KANJIDIC_Project', by: EDRDG, use: 'Kanji meanings, readings, school grades and JLPT levels', licence: 'by-sa-4' },
      { name: 'KRADFILE', href: 'https://www.edrdg.org/krad/kradinf.html', by: EDRDG, use: 'Kanji parts', licence: 'by-sa-4' },
      { name: 'JmdictFurigana', href: 'https://github.com/Doublevil/JmdictFurigana', by: 'Doublevil', use: 'Furigana for N2 and N1 words', licence: 'by-sa-4' },
    ],
  },
  {
    label: 'Example sentences',
    id: 'sentences',
    sources: [
      { name: 'Tanaka Corpus', href: 'https://www.edrdg.org/wiki/index.php/Tanaka_Corpus', by: EDRDG, use: 'Example sentences', licence: 'by-sa-4' },
      { name: 'Tatoeba', href: 'https://tatoeba.org/', by: 'Tatoeba contributors, listed below', use: 'Grammar example sentences and their English translations. Each sentence links to its page.', licence: 'by-2-fr' },
    ],
  },
  {
    label: 'Stroke order',
    id: 'strokes',
    sources: [{ name: 'KanjiVG', href: 'https://kanjivg.tagaini.net/', by: 'Copyright © 2009–2026 Ulrich Apel', use: 'Stroke order', licence: 'by-sa-3' }],
  },
  {
    label: 'JLPT levels',
    id: 'jlpt',
    sources: [
      { name: 'JLPT Resources', href: 'http://www.tanos.co.uk/jlpt/', by: 'Jonathan Waller', use: 'Word levels', licence: 'by-4' },
      { name: 'yomichan-jlpt-vocab', href: 'https://github.com/stephenmk/yomichan-jlpt-vocab', by: 'Stephen Kraus', use: 'Word levels, from Jonathan Waller’s lists', licence: 'by-4' },
    ],
  },
  {
    label: 'Fonts',
    id: 'fonts',
    sources: [
      { name: 'Zen Maru Gothic', by: 'Yoshimichi Ohira', use: 'Japanese typeface', licence: 'ofl', licenceFile: { label: 'License file', href: `${base}fonts/OFL.txt` } },
      { name: 'Allo', href: 'https://allo.joshpuckett.me/', by: 'Josh Puckett, based on Inter', use: 'Latin typeface', licence: 'ofl', licenceFile: { label: 'License file', href: `${base}fonts/OFL-Allo.txt` } },
      { name: 'Inter', href: 'https://github.com/rsms/inter', by: 'The Inter Project Authors', use: 'The typeface Allo is based on', licence: 'ofl', licenceFile: { label: 'License file', href: `${base}fonts/OFL-Allo.txt` } },
    ],
  },
]

const link = 'underline underline-offset-4 decoration-1 hover:decoration-2'

function Row({ children }: { children: ReactNode }) {
  return (
    <li className="relative grid gap-0.5 px-4 py-3 text-base after:absolute after:start-4 after:end-0 after:bottom-0 after:h-px after:bg-border last:after:hidden">
      {children}
    </li>
  )
}

function SourceRow({ s }: { s: Source }) {
  const l = LICENCES[s.licence]
  return (
    <Row>
      {s.href ? (
        <a href={s.href} className={cn(link, 'font-medium')}>
          {s.name}
        </a>
      ) : (
        <span className="font-medium">{s.name}</span>
      )}
      <span className="text-sm text-muted-foreground">{s.by}</span>
      <span className="text-sm text-muted-foreground">{s.use}</span>
      <span className="text-sm">
        <a href={l.href} className={link}>
          {l.name}
        </a>
        {s.licenceFile && (
          <>
            {' · '}
            <a href={s.licenceFile.href} className={link}>
              {s.licenceFile.label}
            </a>
          </>
        )}
      </span>
    </Row>
  )
}

const note = 'px-1 pt-1 text-xs text-muted-foreground'

/** The Credits page. `back` is the way back: the app's back link, or the site's link home. `end` closes the page (the site repeats its link home there). */
export function CreditsPage({ back, end }: { back?: ReactNode; end?: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-col gap-8 px-4 pt-1 pb-12 sm:px-6">
      <div className="grid gap-2">
        {back}
        <h1 className="text-3xl font-bold tracking-[-0.01em]">Credits</h1>
        <p className="text-base text-muted-foreground">Komichi is built on open data. Thank you to all the people who make and share it.</p>
      </div>

      {GROUPS.map((g) => (
        <Group key={g.id} label={g.label} labelId={`credits-${g.id}`} id={g.id}>
          <RowCard>
            {g.sources.map((s) => (
              <SourceRow key={s.name} s={s} />
            ))}
          </RowCard>
          {g.id === 'dictionary' && (
            <p className={note}>
              These files are used under the{' '}
              <a href={EDRDG_LICENCE} className={link}>
                EDRDG license
              </a>
              .
            </p>
          )}
          {g.id === 'sentences' && (
            <details className="group rounded-2xl bg-card px-4 py-3 shadow-[inset_0_0_0_1px_var(--border)]">
              <summary className="flex min-h-7 cursor-pointer list-none items-center justify-between gap-3 text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Tatoeba contributors ({tatoeba.contributors.length})
                <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-90">
                  ›
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tatoeba.contributors.join(', ')}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {tatoeba.orphans.toLocaleString('en')} sentences have no known author on Tatoeba.
              </p>
            </details>
          )}
          {g.id === 'jlpt' && <p className={note}>JLPT levels are unofficial. They follow Jonathan Waller’s lists.</p>}
        </Group>
      ))}

      <Group label="Open-source software" labelId="credits-software" id="software">
        <RowCard>
          <Row>
            <a href={`${base}third-party-licences.txt`} className={cn(link, 'font-medium')}>
              Third-party licenses
            </a>
            <span className="text-sm text-muted-foreground">The software libraries Komichi uses, with their licenses and copyright notices</span>
          </Row>
        </RowCard>
      </Group>

      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">
          Lessons made from this data are shared under{' '}
          <a href={LICENCES['by-sa-4'].href} className={link}>
            CC BY-SA 4.0
          </a>
          .{' '}
          <a href={DATA_FOLDER} className={link}>
            See the data
          </a>
        </p>
        <p className="text-sm text-muted-foreground">Komichi is not endorsed by EDRDG or any other source listed here.</p>
      </div>
      {end}
    </main>
  )
}

/** In the app: reached from About. */
export default function Credits() {
  return <CreditsPage back={<BackLink to="/about" label="About" />} />
}
