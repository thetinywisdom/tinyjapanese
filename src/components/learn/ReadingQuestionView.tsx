import { useEffect, useId, useRef, useState } from 'react'
import { toKana } from 'wanakana'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { TypedQuestion } from '@/learn/questions'
import { cn } from '@/lib/utils'
import { groupName } from '@/learn/verbs'
import { Highlighted } from './Highlighted'
import { Ruby } from './Ruby'
import { CheckBadge, STREAK_FROM } from './RightMark'
import { StreakBadge } from './StreakBadge'
import type { Phase } from './practice-state'

/** Romaji becomes kana as it is typed; an unfinished syllable ("ch", a lone "n") waits. */
const asKana = (raw: string) => toKana(raw.toLowerCase(), { IMEMode: true })

export function ReadingQuestionView({
  question: q,
  phase,
  onSubmit,
}: {
  question: TypedQuestion
  phase: Phase
  onSubmit: (text: string) => void
}) {
  const [value, setValue] = useState('')
  const composing = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const id = useId()
  const right = phase.kind === 'right'
  const note = phase.kind === 'ask' ? phase.note : undefined

  useEffect(() => input.current?.focus(), [])
  // A right answer hands focus to Next: Enter moves on, and the field shows only its green border.
  useEffect(() => {
    if (right) next.current?.focus()
  }, [right])
  // After "that’s a reading too", clear the field for another try.
  const [seenPhase, setSeenPhase] = useState(phase)
  if (phase !== seenPhase) {
    setSeenPhase(phase)
    if (note) setValue('')
  }

  // A kana’s sound is typed as romaji and stays romaji: turned into kana, it would show the answer.
  const kana = q.type === 'kana-sound'
  const verb = q.type === 'verb-form' ? q.verb : null
  const word = q.type === 'kana-sound' ? q.kana : q.type === 'verb-form' ? q.verb.word : q.word
  const highlight = q.type === 'reading' ? q.highlight : { start: 0, end: [...word].length, sound: q.accepted[0] }
  const meaning =
    q.type === 'reading' ? q.wordMeaning : q.type === 'word-reading' ? q.meaning : verb ? `${verb.meaning} · ${groupName(verb.group)}` : ''
  const part = [...word].slice(highlight.start, highlight.end).join('')
  const saidDifferently = right && q.type === 'reading' && q.word !== q.kanji && phase.typed !== q.highlight.sound
  const convert = (raw: string) => (kana ? raw : asKana(raw))
  // Once the keyboard has opened, scroll just enough that Check shows above it.
  const scrollTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(scrollTimer.current), [])
  const keepInView = () => {
    clearTimeout(scrollTimer.current)
    scrollTimer.current = setTimeout(() => {
      const button = next.current
      const view = typeof window === 'undefined' ? undefined : window.visualViewport
      if (!button || !view) return
      const hidden = button.getBoundingClientRect().bottom + 12 - (view.offsetTop + view.height)
      if (hidden > 0) window.scrollBy({ top: hidden, behavior: 'smooth' })
    }, 350)
  }

  return (
    <form
      // Each new question arrives with the house’s smallest entrance: seen many times a lesson, so 150ms and 4px.
      className="flex flex-1 animate-rise-sm flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(value)
      }}
    >
      {/* The word’s line is tall enough for furigana, so the card keeps one height with or without it. */}
      <Card className="items-center gap-0 rounded-3xl px-5 py-5 text-center">
        <label htmlFor={id} className="text-xl font-bold text-foreground text-balance">
          {kana
            ? 'Type its sound in romaji'
            : q.type === 'verb-form'
              ? `Type its ${q.formName}`
              : 'Type the reading of the highlighted part'}
        </label>
        {verb ? (
          <Ruby text={verb.furigana} className="text-[40px] leading-[1.9] tracking-[0.02em]" />
        ) : kana ? (
          <p lang="ja" className="font-jp text-[72px] leading-[1.6]">
            {q.kana}
          </p>
        ) : (
          <Highlighted
            word={word}
            highlight={highlight}
            furigana={q.type === 'reading' ? q.furigana : undefined}
            className="text-[40px] leading-[1.9] tracking-[0.02em]"
          />
        )}
        {/* Most screen readers don’t say what is marked, so the field says it. */}
        <span id={`${id}-part`} className="sr-only">
          {kana
            ? `The kana is ${q.kana}.`
            : verb
              ? `The verb is ${verb.word}, read ${verb.reading}, ${groupName(verb.group)}.`
              : `In ${word}, the highlighted part is ${part}.`}
        </span>
        {meaning && <p className="text-base text-muted-foreground">{meaning}</p>}
      </Card>
      {/* A right answer is checked inside the field, the way a right choice is checked on the choice. */}
      <div className="relative">
        <Input
          ref={input}
          id={id}
          aria-describedby={`${id}-part`}
          lang={kana ? 'en' : 'ja'}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          readOnly={right}
          value={value}
          onFocus={keepInView}
          onCompositionStart={() => (composing.current = true)}
          onCompositionEnd={(e) => {
            composing.current = false
            setValue(convert(e.currentTarget.value))
          }}
          onChange={(e) => setValue(composing.current ? e.target.value : convert(e.target.value))}
          className={cn(
            // Its 2px edge turning teal is the focus mark; a ring on top would make it 5px thick.
            'h-13 rounded-2xl border-2 border-muted-foreground bg-card px-4 text-2xl transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-0',
            !kana && 'font-jp',
            right && 'border-mastered-edge pe-14',
          )}
        />
        {right && <CheckBadge className="absolute end-4 top-1/2 size-6 -translate-y-1/2" />}
      </div>
      <p role="status" className="flex min-h-5 flex-col items-center gap-1.5 text-center text-base empty:min-h-0">
        {note && (
          <span key={String(note)} className="animate-rise-sm">
            {note}
          </span>
        )}
        {right && <span className="sr-only">{phase.streak >= STREAK_FROM ? `Right, ${phase.streak} in a row` : 'Right'}</span>}
        {right && phase.streak >= STREAK_FROM && <StreakBadge streak={phase.streak} />}
        {saidDifferently && (
          <span lang="ja" className="animate-rise-sm font-jp text-muted-foreground [animation-delay:60ms]">
            In {q.word} it’s said {q.highlight.sound}.
          </span>
        )}
      </p>
      {/* On a phone the keyboard covers the bottom of the screen, so Check sits right under the field, where it stays
          in view above the keyboard. */}
      <div className="mt-auto pt-2 pointer-coarse:mt-0">
        <Button ref={next} type="submit" className="h-13 w-full rounded-full text-base font-bold">
          {right ? 'Next' : 'Check'}
        </Button>
      </div>
    </form>
  )
}
