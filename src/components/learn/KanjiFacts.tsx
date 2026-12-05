import { Info } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import type { CourseKanji } from '@/content/types'
import { toHiragana } from '@/content/kana'

/** The parts a kanji is built from, with their names. A kanji that is its own only part has none to show. */
export function Parts({ kanji }: { kanji: CourseKanji }) {
  const parts = kanji.parts.filter((p) => p.char !== kanji.char)
  if (!parts.length) return null
  return (
    <ul aria-label="Parts" className="flex flex-wrap gap-2">
      {parts.map((p) => (
        <li key={p.char} className="flex items-baseline gap-1.5 rounded-xl bg-secondary px-2.5 py-1.5 text-sm">
          <span lang="ja" className="font-jp text-lg">
            {p.char}
          </span>
          {p.name}
        </li>
      ))}
    </ul>
  )
}

/** Each reading with its example word, the word's reading when it differs, and its meaning. */
export function Readings({ kanji }: { kanji: CourseKanji }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="grid gap-2">
      <div className="flex items-center gap-1.5">
        <h2 id={id} className="text-[15px] font-extrabold">
          Readings
        </h2>
        <KunOn />
      </div>
      <ReadingList kanji={kanji} />
    </section>
  )
}

/** What kun and on mean, in a sheet from the info button: a beginner needs it once, everyone else never. */
function KunOn() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="What are kun and on?"
          className="relative rounded-full text-muted-foreground after:absolute after:-inset-1.5 hover:bg-transparent hover:text-foreground"
        >
          <Info className="size-[18px]" strokeWidth={2} aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false} className="gap-3 px-6 pt-6 pb-7 text-[15px] leading-relaxed">
        <SheetTitle className="text-[19px]">Two kinds of reading</SheetTitle>
        <SheetDescription className="text-[15px] text-foreground">Most kanji can be read in more than one way.</SheetDescription>
        <p>
          <b>kun</b> is the native Japanese reading. It is often used when the kanji stands on its own or is followed by kana.
        </p>
        <p>
          <b>on</b> is the reading that came from Chinese. It is mostly used in words made of two or more kanji.
        </p>
        <SheetClose asChild>
          <Button className="mt-2 h-12 w-full rounded-full text-[15px] font-bold">Got it</Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}

function ReadingList({ kanji }: { kanji: CourseKanji }) {
  return (
    <dl className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-2 gap-y-2 text-sm">
      {kanji.readings.map((r) => (
        <div key={r.kind + r.kana} className="contents">
          <dt className="text-[13px] text-muted-foreground">{r.kind}</dt>
          <dd>
            <span lang="ja" className="font-jp">
              {toHiragana(r.kana)}
            </span>
            {r.example && (
              <>
                {' · '}
                <span lang="ja" className="font-jp">
                  {r.example.word}
                </span>{' '}
                {toHiragana(r.example.reading) !== toHiragana(r.kana) && (
                  <span lang="ja" className="font-jp text-muted-foreground">
                    {r.example.reading}
                  </span>
                )}
                {r.example.meaning && (
                  <span className="text-muted-foreground">
                    {toHiragana(r.example.reading) !== toHiragana(r.kana) ? ', ' : ''}
                    {r.example.meaning}
                  </span>
                )}
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
