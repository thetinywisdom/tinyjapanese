import { Fragment } from 'react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { verbByWord, type Verb } from '@/content/verbs'
import { Pieces } from './Ruby'
import { conjugate, explain, formRule, soundChanges, type VerbForm } from '@/learn/verbs'

export type VerbCardKind = 'intro' | 'ru' | 'u' | 'irregular'

/** A verb and one of its forms, with readings over the kanji and the changed ending marked. */
function Change({ verb, form }: { verb: Verb; form: VerbForm }) {
  const c = conjugate(verb, form.key)
  // What stays: the reading minus る for a ru-verb, minus the last sound for a u-verb; nothing for する and 来る.
  const stem = verb.group === 'irregular' ? '' : verb.reading.slice(0, -1)
  const changed = c.kana.slice(stem.length)
  const [head, tail] = c.furigana
  const rest = tail ? tail[0] : ''
  const keep = Math.max(0, rest.length - changed.length)
  return (
    <li className="flex items-baseline gap-3">
      <span lang="ja" className="w-20 shrink-0 font-jp text-lg leading-[1.9]">
        <ruby>
          {verb.furigana[0][0]}
          <rt>{verb.furigana[0][1]}</rt>
        </ruby>
        {verb.furigana[1]?.[0]}
      </span>
      <span aria-hidden="true" className="text-muted-foreground">
        →
      </span>
      <span lang="ja" className="font-jp text-2xl leading-[1.9]">
        {tail ? (
          <>
            <ruby>
              {head[0]}
              <rt>{head[1]}</rt>
            </ruby>
            {rest.slice(0, keep)}
            <span className="font-bold text-primary">{rest.slice(keep)}</span>
          </>
        ) : (
          <span className="font-bold text-primary">{c.kana}</span>
        )}
      </span>
    </li>
  )
}

const v = (w: string) => verbByWord(w)!
const EXAMPLES = { ru: ['食べる', '見る'], u: ['書く', '会う', '帰る'], irregular: ['する', '来る'] } as const
const TITLES = { ru: 'ru-verbs', u: 'u-verbs', irregular: 'する and 来る' } as const

/** One card of a verb form lesson: what verbs are (first lesson only), then how each kind makes the form. */
export function VerbFormCard({ form, kind }: { form: VerbForm; kind: VerbCardKind }) {
  if (kind === 'intro')
    return (
      <Card className="gap-3 rounded-3xl px-5 py-5">
        <h2 className="text-xl font-extrabold">Three kinds of verbs</h2>
        <p className="text-[15px]">A verb's dictionary form ends in an u sound. How it changes depends on its kind:</p>
        <ul className="grid gap-2 text-[15px]">
          <li>
            <span className="font-bold">ru-verbs</span> end in いる or える:{' '}
            <span lang="ja" className="font-jp">
              食べる, 見る
            </span>
          </li>
          <li>
            <span className="font-bold">u-verbs</span> end in any other u sound:{' '}
            <span lang="ja" className="font-jp">
              書く, 飲む, 作る
            </span>
            . A few end in いる or える too:{' '}
            <span lang="ja" className="font-jp">
              帰る, 入る, 走る, 切る
            </span>
          </li>
          <li>
            <span className="font-bold">Irregular</span>: just{' '}
            <span lang="ja" className="font-jp">
              する
            </span>{' '}
            and{' '}
            <span lang="ja" className="font-jp">
              来る
            </span>
          </li>
        </ul>
        <p className="text-sm text-muted-foreground">Practice always says which kind a verb is.</p>
      </Card>
    )

  const sounds = kind === 'u' && (form.key === 'te' || form.key === 'ta' || form.key === 'tara') ? soundChanges(form.key) : null
  return (
    <Card className="gap-3 rounded-3xl px-5 py-5">
      <p className="text-[13px] font-extrabold text-primary">
        The {form.name} ·{' '}
        <span lang="ja" className="font-jp">
          {form.ending}
        </span>
      </p>
      <h2 className="-mt-2 text-xl font-extrabold">{TITLES[kind]}</h2>
      <p className="text-[15px]">
        {kind === 'irregular' ? 'These two change in their own way. Learn them as they are.' : formRule(form.key, kind)}
      </p>
      <Separator />
      {sounds ? (
        <>
          <table aria-label="u-verb endings" className="w-full text-left text-[15px]">
            <thead className="text-[13px] text-muted-foreground">
              <tr>
                <th className="pe-3 pb-1 font-semibold">Ends in</th>
                <th className="pe-3 pb-1 font-semibold">Becomes</th>
                <th className="pb-1 font-semibold">Example</th>
              </tr>
            </thead>
            <tbody lang="ja" className="font-jp">
              {sounds.map((s) => (
                <tr key={s.sounds}>
                  <td className="pe-3 py-0.5 whitespace-nowrap">{s.sounds}</td>
                  <td className="pe-3 py-0.5 font-bold text-primary">{s.ending}</td>
                  <td className="py-0.5 leading-[1.9]">
                    {s.examples.map((x, i) => (
                      <Fragment key={x.word}>
                        {i > 0 && '、'}
                        <span className="whitespace-nowrap">
                          <Pieces text={conjugate(x, form.key).furigana} />
                        </span>
                      </Fragment>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm">{explain(v('行く'), form.key)}</p>
        </>
      ) : (
        <ul className="grid gap-1">
          {EXAMPLES[kind].map((w) => (
            <Change key={w} verb={v(w)} form={form} />
          ))}
        </ul>
      )}
      {kind === 'ru' && (
        <p className="text-sm text-muted-foreground">
          <span lang="ja" className="font-jp text-foreground">
            {conjugate(v('食べる'), form.key).written}
          </span>{' '}
          means {form.use}.
        </p>
      )}
    </Card>
  )
}
