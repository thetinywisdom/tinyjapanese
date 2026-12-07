import { useEffect, useId, useRef, type MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import course from '@/content/course'
import kanaCourse from '@/content/kana-course'
import type { CourseKanji } from '@/content/types'
import { wordId, type KanaPickQuestion, type KanaSoundQuestion, type Question } from '@/learn/questions'
import { explain, type VerbFormQuestion } from '@/learn/verbs'
import { grammarNow, patternFurigana, type GrammarPattern } from '@/content/grammar'
import { grammarId, splitFurigana } from '@/learn/grammar'
import { Highlighted } from './Highlighted'
import { readingSummary } from '@/learn/describe'
import { Parts } from './KanjiFacts'
import { Pieces, Ruby } from './Ruby'
import { BottomBar } from '@/components/BottomBar'

const kanjiByChar = (c: string) => course.kanji.find((k) => k.char === c)

function KanjiLine({ kanji }: { kanji: CourseKanji }) {
  return (
    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-2 text-base">
      <span lang="ja" className="font-jp text-2xl">
        {kanji.char}
      </span>
      <span>
        {kanji.meaning}.{' '}
        <span lang="ja" className="font-jp">
          {readingSummary(kanji)}
        </span>
      </span>
    </div>
  )
}

/** A missed verb form: the right one with readings, then the step that makes it. */
function VerbHow({ q, typed, close }: { q: VerbFormQuestion; typed?: string; close: boolean }) {
  return (
    <>
      <p className="text-2xl">
        {close && 'Close. '}You typed{' '}
        <s className="text-muted-foreground" lang="ja">
          {typed}
        </s>
        {". It’s "}
        <u className="decoration-primary decoration-[3px] underline-offset-4" lang="ja">
          {q.answer.kana}
        </u>
        .
      </p>
      <div className="text-center">
        <Ruby text={q.answer.furigana} className="block text-3xl leading-[1.9]" />
        <p className="text-base text-muted-foreground">
          The {q.formName} of{' '}
          <span lang="ja" className="font-jp text-foreground">
            {q.verb.word}
          </span>
          , {q.verb.meaning}
        </p>
      </div>
      <Separator />
      <p className="text-base">{explain(q.verb, q.form)}</p>
    </>
  )
}

/** A missed grammar question: the right answer, the sentence with the pattern marked, and how the pattern works. */
function GrammarHow({ pattern: p, picked, blank }: { pattern: GrammarPattern; picked?: string; blank: boolean }) {
  const e = p.examples[blank ? p.blank.example : 0]
  const [before, form, after] = splitFurigana(e.furigana, e.at, e.at + e.form.length)
  return (
    <>
      <p className="text-2xl">
        You picked{' '}
        <s className="text-muted-foreground" lang={blank ? 'ja' : undefined}>
          {picked}
        </s>
        {blank ? ". It’s " : '. It means '}
        <u className="decoration-primary decoration-[3px] underline-offset-4" lang={blank ? 'ja' : undefined}>
          {blank ? p.blank.answer : p.meaning}
        </u>
        .
      </p>
      <div className="text-center">
        <p lang="ja" className="font-jp text-2xl leading-[2]">
          <Pieces text={before} />
          <span className="font-bold text-primary">
            <Pieces text={form} />
          </span>
          <Pieces text={after} />
        </p>
        <p className="text-base text-muted-foreground">{e.en}</p>
      </div>
      <Separator />
      <div className="grid gap-1 text-base">
        <p>
          <span lang="ja" className="font-jp font-bold">
            <Pieces text={patternFurigana(p.id, p.pattern)} />
          </span>{' '}
          · {p.meaning}
        </p>
        <p lang="ja" className="font-jp text-base text-muted-foreground">
          {p.attachFurigana ? <Pieces text={p.attachFurigana} /> : p.attach}
        </p>
      </div>
    </>
  )
}

const kanaOf = (c: string) => kanaCourse.find((k) => k.char === c)

/** A missed kana: the right one with its sound, and the one picked by mistake with its own. */
function KanaHow({
  q,
  typed,
  picked,
  close,
}: {
  q: KanaSoundQuestion | KanaPickQuestion
  typed?: string
  picked?: string
  close: boolean
}) {
  const right = q.type === 'kana-sound' ? q.kana : q.answer
  const k = kanaOf(right)
  const wrong = q.type === 'kana-pick' && picked ? kanaOf(picked) : undefined
  return (
    <>
      <p className="text-2xl">
        {close && 'Close. '}
        {q.type === 'kana-pick' ? 'You picked ' : 'You typed '}
        <s className="text-muted-foreground" lang={q.type === 'kana-pick' ? 'ja' : undefined}>
          {q.type === 'kana-pick' ? picked : typed}
        </s>
        {". It’s "}
        <u className="decoration-primary decoration-[3px] underline-offset-4" lang={q.type === 'kana-pick' ? 'ja' : undefined}>
          {q.type === 'kana-pick' ? right : q.romaji}
        </u>
        .
      </p>
      <div className="text-center">
        <p lang="ja" className="font-jp text-[72px] leading-[1.4]">
          {right}
        </p>
        <p className="text-base">
          <span lang="ja" className="font-jp">
            {right}
          </span>{' '}
          sounds like {q.romaji}
        </p>
        {k?.example && (
          <p className="mt-1 text-base text-muted-foreground">
            <span lang="ja" className="font-jp text-foreground">
              {k.example.kana}
            </span>{' '}
            · “{k.example.meaning}”
          </p>
        )}
      </div>
      {wrong && (
        <>
          <Separator />
          <p className="text-base">
            <span lang="ja" className="font-jp text-2xl">
              {wrong.char}
            </span>{' '}
            is {wrong.romaji}
          </p>
        </>
      )}
    </>
  )
}

/** What a wrong answer opens: the right answer in its word, and what the card taught. Nothing red, no score. */
/** How long an explanation stays before Continue works: longer than a double press or a key repeat. */
export const SETTLE_MS = 700

export function HowItWorks({
  question: q,
  typed,
  picked,
  close,
  onContinue,
}: {
  question: Question
  typed?: string
  picked?: string
  close: boolean
  onContinue: () => void
}) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  // A double or held-down Enter on the answer would land here and skip the explanation unread:
  // Continue only works once the explanation has been on screen for a moment.
  const shownAt = useRef(0)
  useEffect(() => {
    shownAt.current = performance.now()
  }, [])
  const proceed = (e: MouseEvent<HTMLButtonElement>) => {
    // detail 0: pressed from the keyboard. A tap or click always works.
    if (e.detail === 0 && performance.now() - shownAt.current < SETTLE_MS) return
    onContinue()
  }

  const grammar = q.itemId.startsWith('grammar:') ? grammarNow()?.find((p) => grammarId(p.id) === q.itemId) : undefined
  if (q.type === 'kana-sound' || q.type === 'kana-pick' || q.type === 'verb-form' || q.type === 'grammar-blank' || grammar)
    return (
      <div className="flex flex-1 animate-rise flex-col gap-3">
        <Card id={id} className="gap-3 rounded-3xl px-5 py-5">
          <h2 className="sr-only">Here’s how it works</h2>
          {grammar ? (
            <GrammarHow pattern={grammar} picked={picked} blank={q.type === 'grammar-blank'} />
          ) : q.type === 'verb-form' ? (
            <VerbHow q={q} typed={typed} close={close} />
          ) : q.type === 'kana-sound' || q.type === 'kana-pick' ? (
            <KanaHow q={q} typed={typed} picked={picked} close={close} />
          ) : null}
        </Card>
        <p className="text-center text-base text-muted-foreground">This one comes back later in this round.</p>
        <BottomBar>
          <Button
            ref={button}
            type="button"
            aria-describedby={id}
            onClick={proceed}
            className="h-13 w-full rounded-full text-base font-bold"
          >
            Continue
          </Button>
        </BottomBar>
      </div>
    )

  const word = q.type === 'meaning' ? null : q.type === 'word-reading' ? course.words.find((w) => wordId(w.id) === q.itemId) : null
  const kanji =
    q.type === 'reading' ? kanjiByChar(q.kanji) : q.type === 'meaning' && q.itemId.startsWith('kanji:') ? kanjiByChar(q.prompt) : undefined
  const meaningWord = q.type === 'meaning' && !kanji ? course.words.find((w) => wordId(w.id) === q.itemId) : undefined
  const expected = q.type === 'reading' ? q.highlight.sound : q.type === 'word-reading' ? q.accepted[0] : q.answer

  return (
    <div className="flex flex-1 animate-rise flex-col gap-3">
      <Card id={id} className="gap-3 rounded-3xl px-5 py-5">
        <h2 className="sr-only">Here’s how it works</h2>
        <p className="text-2xl">
          {close && 'Close. '}
          {q.type === 'meaning' ? 'You picked ' : 'You typed '}
          <s className="text-muted-foreground" lang={q.type === 'meaning' ? undefined : 'ja'}>
            {q.type === 'meaning' ? picked : typed}
          </s>
          {". It’s "}
          <u className="decoration-primary decoration-[3px] underline-offset-4" lang={q.type === 'meaning' ? undefined : 'ja'}>
            {expected}
          </u>
          .
        </p>
        {q.type === 'reading' && (
          <div className="text-center">
            <Highlighted word={q.word} highlight={q.highlight} furigana={q.furigana} revealed className="block text-3xl leading-[1.9]" />
            <p className="text-base">
              <span lang="ja" className="font-jp">
                {q.wordReading}
              </span>
              {q.wordMeaning && <span className="text-muted-foreground"> · {q.wordMeaning}</span>}
            </p>
          </div>
        )}
        {q.type !== 'reading' && (
          <div className="text-center">
            <p lang="ja" className="font-jp text-3xl leading-[1.9]">
              {(word ?? meaningWord)?.furigana ? (
                <Pieces text={(word ?? meaningWord)!.furigana!} />
              ) : q.type === 'meaning' ? (
                q.prompt
              ) : (
                q.word
              )}
            </p>
            <p className="text-base">
              {/* A word shows its reading, then the meaning after a dot; a single kanji (its readings are in the
                  line below) shows the meaning alone, with no dot hanging in front of it. */}
              {(word ?? meaningWord) && (
                <span lang="ja" className="font-jp">
                  {(word ?? meaningWord)!.reading}{' '}
                </span>
              )}
              <span className="text-muted-foreground">
                {(word ?? meaningWord) ? '· ' : ''}
                {q.type === 'meaning' ? q.answer : q.meaning}
              </span>
            </p>
          </div>
        )}
        <Separator />
        {kanji ? (
          <>
            <KanjiLine kanji={kanji} />
            <Parts kanji={kanji} />
          </>
        ) : (
          (word ?? meaningWord)?.kanji.map((c) => kanjiByChar(c)).map((k) => k && <KanjiLine key={k.char} kanji={k} />)
        )}
      </Card>
      <p className="text-center text-base text-muted-foreground">This one comes back later in this round.</p>
      <BottomBar>
        <Button
          ref={button}
          type="button"
          aria-describedby={id}
          onClick={proceed}
          className="h-13 w-full rounded-full text-base font-bold"
        >
          Continue
        </Button>
      </BottomBar>
    </div>
  )
}
