import { BackLink } from '@/components/BackLink'
import { Group, RowCard } from '@/components/GroupedList'
import { Ruby } from '@/components/learn/Ruby'
import { cn } from '@/lib/utils'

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
  {
    name: 'JmdictFurigana',
    href: 'https://github.com/Doublevil/JmdictFurigana',
    by: 'Doublevil',
    use: 'Which kana go over which kanji',
    licence: 'by-sa-4',
  },
  {
    name: 'JLPT word lists',
    href: 'https://github.com/stephenmk/yomichan-jlpt-vocab',
    by: 'Jonathan Waller, via Stephen Kraus’s yomichan-jlpt-vocab',
    use: 'Word levels',
    licence: 'by',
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
    name: 'Allo',
    href: 'https://allo.joshpuckett.me/',
    by: 'Josh Puckett',
    use: 'Latin typeface',
    licence: 'ofl',
  },
] as const

const LICENCES = {
  'by-sa-4': { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  'by-2-fr': { name: 'CC BY 2.0 FR', href: 'https://creativecommons.org/licenses/by/2.0/fr/' },
  by: { name: 'CC BY', href: 'https://creativecommons.org/licenses/by/4.0/' },
  'by-sa-3': { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  ofl: { name: 'SIL OFL 1.1', href: 'https://openfontlicense.org/' },
}

const link = 'underline underline-offset-4'

export default function About() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-8 px-4 pt-1 pb-12 sm:px-6">
      <div className="grid gap-2">
        <BackLink to="/settings" label="Settings" />
        <h1 className="text-3xl font-bold tracking-[-0.01em]">About</h1>
        <p className="text-base text-muted-foreground">
          Komichi is an app for learning Japanese at your own pace, from your first kana to N1 kanji and words. Grammar goes up to N2 for now. There’s no account: your progress stays on
          this device.
        </p>
        <p className="text-base text-muted-foreground">
          Its name is <Ruby text={[['小', 'こ'], ['道', 'みち']]} className="text-xl text-foreground" />, a little path.
        </p>
      </div>
      <Group label="Credits" labelId="credits">
        <RowCard>
          {CREDITS.map((c) => {
            const l = LICENCES[c.licence]
            return (
              <li
                key={c.name}
                className="relative grid gap-0.5 px-4 py-3 text-base after:absolute after:start-4 after:end-0 after:bottom-0 after:h-px after:bg-border last:after:hidden"
              >
                <span>
                  <a href={c.href} className={cn(link, 'font-medium')}>
                    {c.name}
                  </a>{' '}
                  <span className="text-muted-foreground">({c.by})</span>
                </span>
                <span className="text-muted-foreground">
                  {c.use} ·{' '}
                  <a href={l.href} className={link}>
                    {l.name}
                  </a>
                </span>
              </li>
            )
          })}
        </RowCard>
        <p className="px-1 pt-1 text-xs text-muted-foreground">
          Thank you to everyone who made and maintains these. The lessons made from them are shared under the same license, CC BY-SA 4.0.
        </p>
      </Group>
    </main>
  )
}
