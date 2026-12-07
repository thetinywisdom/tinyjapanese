import { Fragment } from 'react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { Furigana } from '@/content/types'
import { verbByWord, type Verb } from '@/content/verbs'
import { Pieces, Ruby } from './Ruby'
import { byRule, conjugate, EXCEPTIONS, formRule, soundChanges, type VerbException, type VerbForm } from '@/learn/verbs'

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
      <span lang="ja" className="w-20 shrink-0 font-jp text-xl leading-[1.9]">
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
const TITLES = { ru: 'ru-verbs', u: 'u-verbs', irregular: (
    <>
      <Ruby text={[['する']]} /> and <Ruby text={[['来', 'く'], ['る']]} />
    </>
  ),
} as const

/** Example verbs on the intro card, each with its reading over the kanji (design system: furigana on every kanji). */
const INTRO_FURIGANA: Record<string, Furigana> = {
  食べる: [['食', 'た'], ['べる']],
  見る: [['見', 'み'], ['る']],
  書く: [['書', 'か'], ['く']],
  飲む: [['飲', 'の'], ['む']],
  作る: [['作', 'つく'], ['る']],
  帰る: [['帰', 'かえ'], ['る']],
  入る: [['入', 'はい'], ['る']],
  走る: [['走', 'はし'], ['る']],
  切る: [['切', 'き'], ['る']],
  来る: [['来', 'く'], ['る']],
}

function Words({ words }: { words: string[] }) {
  return (
    <span lang="ja" className="flex flex-wrap gap-x-4 font-jp text-xl leading-9">
      {words.map((w) => (
        <span key={w}>{INTRO_FURIGANA[w] ? <Pieces text={INTRO_FURIGANA[w]} /> : w}</span>
      ))}
    </span>
  )
}

/**
 * A verb that breaks its kind's rule for this form (行く's te-form, ある's negative, くれる's command), with a
 * reading over every kanji (design system).
 */
function ExceptionNote({ e, form }: { e: VerbException; form: VerbForm }) {
  return (
    <p className="text-base leading-9">
      {/* Each form stays on one line. */}
      <Ruby text={e.verb.furigana} className="text-xl whitespace-nowrap" /> is the one exception:{' '}
      <Ruby text={conjugate(e.verb, form.key).furigana} className="text-xl whitespace-nowrap" />, not{' '}
      <Ruby text={byRule(e.verb, form.key).furigana} className="text-xl whitespace-nowrap" />.
    </p>
  )
}

/** The exceptions a card of this kind shows for a form: those it breaks, for the kind it belongs to. */
const notesFor = (form: VerbForm, kind: VerbCardKind) =>
  kind === 'ru' || kind === 'u' ? EXCEPTIONS.filter((e) => e.forms.includes(form.key) && e.verb.group === kind) : []


/** One card of a verb form lesson: what verbs are (first lesson only), then how each kind makes the form. */
export function VerbFormCard({ form, kind }: { form: VerbForm; kind: VerbCardKind }) {
  if (kind === 'intro')
    return (
      <Card className="gap-3 rounded-3xl px-5 py-5">
        <h2 className="text-2xl font-bold">Three kinds of verbs</h2>
        <p className="text-base">A verb's dictionary form ends in an u sound. How it changes depends on its kind.</p>
        <ul className="grid gap-3 text-base">
          <li className="grid gap-1">
            <span>
              <span className="font-bold">ru-verbs</span> end in いる or える
            </span>
            <Words words={['食べる', '見る']} />
          </li>
          <li className="grid gap-1">
            <span>
              <span className="font-bold">u-verbs</span> end in any other u sound
            </span>
            <Words words={['書く', '飲む', '作る']} />
            <span className="text-muted-foreground">A few end in いる or える too</span>
            <Words words={['帰る', '入る', '走る', '切る']} />
          </li>
          <li className="grid gap-1">
            <span className="font-bold">Irregular</span>
            <Words words={['する', '来る']} />
          </li>
        </ul>
        <p className="text-base text-muted-foreground">Practice always says which kind a verb is.</p>
      </Card>
    )

  const sounds = kind === 'u' && (form.key === 'te' || form.key === 'ta' || form.key === 'tara') ? soundChanges(form.key) : null
  return (
    <Card className="gap-3 rounded-3xl px-5 py-5">
      <p className="text-xs font-bold text-primary">
        The {form.name} ·{' '}
        <span lang="ja" className="font-jp">
          〜{form.ending}
        </span>
      </p>
      <h2 className="-mt-2 text-2xl font-bold">{TITLES[kind]}</h2>
      <p className="text-base">
        {kind === 'irregular' ? 'These two change in their own way. Learn them as they are.' : formRule(form.key, kind)}
      </p>
      <Separator />
      {sounds ? (
        <>
          <table aria-label="u-verb endings" className="w-full text-left text-base">
            <thead className="text-xs text-muted-foreground">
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
        </>
      ) : (
        <ul className="grid gap-1">
          {EXAMPLES[kind].map((w) => (
            <Change key={w} verb={v(w)} form={form} />
          ))}
        </ul>
      )}
      {notesFor(form, kind).map((e) => (
        <ExceptionNote key={e.key} e={e} form={form} />
      ))}
      {kind === 'ru' && (
        <p className="text-base text-muted-foreground">
          <Ruby text={conjugate(v('食べる'), form.key).furigana} className="text-xl text-foreground" />{' '}
          means {form.use}.
        </p>
      )}
    </Card>
  )
}
