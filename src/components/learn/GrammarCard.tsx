import { useId } from 'react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { patternFurigana, type GrammarExample, type GrammarPattern } from '@/content/grammar'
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
      {/* Most sentences are Tatoeba’s (CC BY 2.0 FR), which asks us to name each sentence’s author: each number opens the sentence’s page there,
          followed by who wrote it and its translation. Sentences written for Komichi have no source id. */}
      {p.examples.some((e) => e.sourceId) && (
        <div className="grid gap-0.5 text-xs text-muted-foreground">
          <p>Examples from Tatoeba</p>
          <ul className="grid">
            {p.examples.map(
              (e, i) =>
                e.sourceId && (
                  <li key={e.sourceId} className="flex flex-wrap items-baseline gap-x-1.5">
                    <a
                      href={`https://tatoeba.org/en/sentences/show/${e.sourceId}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Example ${i + 1} on Tatoeba`}
                      className="relative inline-flex min-h-6 min-w-6 items-center justify-center font-semibold underline underline-offset-2 after:absolute after:-inset-x-1 after:-inset-y-2.5"
                    >
                      {i + 1}
                    </a>
                    <span>{exampleCredit(e)}</span>
                  </li>
                ),
            )}
          </ul>
        </div>
      )}
    </Card>
  )
}

/** Who wrote a Tatoeba example and its translation. Copy is a placeholder until the Writer’s comes back. */
export function exampleCredit(e: Pick<GrammarExample, 'author' | 'enAuthor'>): string {
  const names = [...new Set([e.author, e.enAuthor].filter(Boolean))]
  // [LABEL: example sentence author credit, e.g. "by {username}", max 24 chars]
  return names.length ? `by ${names.join(' and ')}` : 'no recorded author'
}
