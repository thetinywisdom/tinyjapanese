const CREDITS = [
  {
    name: 'JMdict',
    href: 'https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project',
    by: 'Electronic Dictionary Research and Development Group',
    use: 'Word meanings and readings',
    licence: 'by-sa-4',
  },
  {
    name: 'KANJIDIC2',
    href: 'https://www.edrdg.org/wiki/index.php/KANJIDIC_Project',
    by: 'EDRDG',
    use: 'Kanji meanings, readings, grades, JLPT levels',
    licence: 'by-sa-4',
  },
  { name: 'KRADFILE', href: 'https://www.edrdg.org/krad/kradinf.html', by: 'EDRDG', use: 'Kanji parts', licence: 'by-sa-4' },
  {
    name: 'Tanaka Corpus',
    href: 'https://www.edrdg.org/wiki/index.php/Tanaka_Corpus',
    by: 'EDRDG',
    use: 'Example sentences',
    licence: 'by-sa-4',
  },
  {
    name: 'Tatoeba',
    href: 'https://tatoeba.org/',
    by: 'Tatoeba contributors',
    use: 'Grammar example sentences and their translations',
    licence: 'by-2-fr',
  },
  { name: 'KanjiVG', href: 'https://kanjivg.tagaini.net/', by: 'Ulrich Apel', use: 'Stroke order', licence: 'by-sa-3' },
  {
    name: 'Zen Maru Gothic',
    href: 'https://fonts.google.com/specimen/Zen+Maru+Gothic',
    by: 'Yoshimichi Ohira',
    use: 'Japanese typeface',
    licence: 'ofl',
  },
  {
    name: 'Nunito',
    href: 'https://fonts.google.com/specimen/Nunito',
    by: 'Vernon Adams and others',
    use: 'Latin typeface',
    licence: 'ofl',
  },
] as const

const LICENCES = {
  'by-sa-4': { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  'by-2-fr': { name: 'CC BY 2.0 FR', href: 'https://creativecommons.org/licenses/by/2.0/fr/' },
  'by-sa-3': { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  ofl: { name: 'SIL OFL 1.1', href: 'https://openfontlicense.org/' },
}

const link = 'font-semibold underline underline-offset-4'

export default function About() {
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pb-8 sm:px-6">
      <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em]">About</h1>
      <p className="max-w-[60ch] text-base leading-relaxed text-muted-foreground">
        Tiny Japanese is a free app for learning Japanese, from zero to N1, at your own pace. There is no account: your progress stays on
        this device.
      </p>
      <section aria-labelledby="credits" className="grid gap-3">
        <h2 id="credits" className="text-xl font-extrabold">
          Credits
        </h2>
        <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
          Tiny Japanese is built on freely licensed Japanese language data. Thank you to everyone who made and maintains it.
        </p>
        <ul className="grid gap-3">
          {CREDITS.map((c) => {
            const l = LICENCES[c.licence]
            return (
              <li key={c.name} className="rounded-2xl bg-card px-4 py-3 text-sm ring-1 ring-foreground/10">
                <a href={c.href} className={link}>
                  {c.name}
                </a>{' '}
                <span className="text-muted-foreground">({c.by})</span>
                <p className="mt-1">
                  {c.use} ·{' '}
                  <a href={l.href} className={link}>
                    {l.name}
                  </a>
                </p>
              </li>
            )
          })}
        </ul>
        <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
          The lessons made from these sources are shared under the same licence, CC BY-SA 4.0.
        </p>
      </section>
    </main>
  )
}
