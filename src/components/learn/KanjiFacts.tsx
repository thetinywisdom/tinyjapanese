import { ChevronDown } from 'lucide-react'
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
  return (
    <div className="grid gap-1">
      <ReadingList kanji={kanji} />
      <KunOn />
    </div>
  )
}

/** What kun and on mean, closed until asked for: a beginner needs it once, everyone else never. */
function KunOn() {
  return (
    <details className="group text-[13px]">
      <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-1 font-semibold text-muted-foreground [&::-webkit-details-marker]:hidden">
        What are kun and on?
        <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" strokeWidth={2.5} aria-hidden="true" />
      </summary>
      <div className="grid gap-1 rounded-xl bg-secondary px-3 py-2.5 leading-relaxed">
        <p>Most kanji can be read in more than one way.</p>
        <p>
          <b>kun</b> is the native Japanese reading. It is often used when the kanji stands on its own or is followed by kana.
        </p>
        <p>
          <b>on</b> is the reading that came from Chinese. It is mostly used in words made of two or more kanji.
        </p>
      </div>
    </details>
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
