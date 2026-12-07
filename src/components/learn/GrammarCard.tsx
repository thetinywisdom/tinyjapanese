import { useId } from 'react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { patternFurigana, type GrammarPattern } from '@/content/grammar'
import { splitFurigana } from '@/learn/grammar'
import { Pieces } from './Ruby'

/** A grammar pattern: what it means, how it attaches, and three example sentences with the pattern marked. */
export function GrammarCard({ pattern: p }: { pattern: GrammarPattern }) {
  const id = useId()
  return (
    <Card role="article" aria-labelledby={id} className="gap-3 rounded-3xl px-5 py-5">
      <div className="grid gap-1">
        <p className="text-xs font-bold text-primary">{p.level} grammar</p>
        <h2 id={id} lang="ja" className="font-jp text-3xl leading-normal">
          <Pieces text={patternFurigana(p.id, p.pattern)} />
        </h2>
        <p className="text-2xl font-bold">{p.meaning}</p>
      </div>
      <div className="grid gap-1 text-base">
        <p lang="ja" className="font-jp">
          {p.attachFurigana ? <Pieces text={p.attachFurigana} /> : p.attach}
        </p>
        <p className="text-base text-muted-foreground">{p.noteFurigana ? <Pieces text={p.noteFurigana} /> : p.note}</p>
      </div>
      <Separator />
      <ul className="grid gap-3">
        {p.examples.map((e, i) => {
          const [before, form, after] = splitFurigana(e.furigana, e.at, e.at + e.form.length)
          return (
            <li key={i}>
              <p lang="ja" className="font-jp text-xl leading-loose">
                <Pieces text={before} />
                <span className="font-bold text-primary">
                  <Pieces text={form} />
                </span>
                <Pieces text={after} />
              </p>
              <p className="text-xs text-muted-foreground">{e.en}</p>
            </li>
          )
        })}
      </ul>
      {/* Most sentences are Tatoeba’s (CC BY 2.0 FR); each number opens its page there. Sentences written for Komichi have no source id. */}
      {p.examples.some((e) => e.sourceId) && (
        <p className="text-xs text-muted-foreground">
          Examples from Tatoeba:{' '}
          {p.examples.map(
            (e, i) =>
              e.sourceId && (
                <a
                  key={e.sourceId}
                  href={`https://tatoeba.org/en/sentences/show/${e.sourceId}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Example ${i + 1} on Tatoeba`}
                  className="relative mx-0.5 inline-flex min-h-6 min-w-6 items-center justify-center font-semibold underline underline-offset-2 after:absolute after:-inset-x-1 after:-inset-y-2.5"
                >
                  {i + 1}
                </a>
              ),
          )}
        </p>
      )}
    </Card>
  )
}
