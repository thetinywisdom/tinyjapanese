import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { ItemTile } from '@/components/learn/ItemTile'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import course from '@/content/course'
import { useGrammar } from '@/content/grammar'
import kana from '@/content/kana-course'
import type { Furigana, Kana } from '@/content/types'
import { verbByWord } from '@/content/verbs'
import { kanjiId } from '@/learn/questions'
import { DAY, FILL_LEVELS, fillLevel, itemState, PLACED_STREAK } from '@/learn/schedule'
import { byRule, conjugate, FORMS, type FormKey } from '@/learn/verbs'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { cn } from '@/lib/utils'
import { Pieces } from '@/components/learn/Ruby'
import { cap, STATE_NAME } from './parts'
import { furiganaOf, type Tile } from './sections'

const FORM_NAMES = Object.fromEntries(FORMS.map((f) => [f.key, f.name])) as Record<FormKey, string>

/** The sound a kana’s row is named by: a, ka… n, kya. */
function rowName(k: Kana): string {
  if (k.romaji === 'n') return 'n'
  if (k.char.length > 1) return k.romaji.slice(0, -1) + 'a'
  return kana.find((x) => x.char === k.row)?.romaji ?? k.row
}

/** "today", "tomorrow", "in 3 days", "in about 3 weeks". */
function when(dueAt: number, now: number): string {
  const days = Math.ceil((dueAt - now) / DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days < 14) return `in ${days} days`
  if (days < 60) return `in about ${Math.round(days / 7)} weeks`
  return `in about ${Math.round(days / 30)} months`
}

/** Whether it was passed in a placement test and not reviewed since. */
const placed = (i: ItemProgress) => !i.reviews && !i.lapses && i.streak >= PLACED_STREAK

// Below where lessons start: never taught, never reviewed (the Writer's line).
const SKIPPED_LINE = 'You already know this, so your lessons start after it.'

function statusLine(t: Tile, now: number): string {
  const i = t.item
  if (!i && t.skipped) return SKIPPED_LINE
  if (!i) {
    const a = t.about
    const lessons =
      a.kind === 'kana'
        ? 'the kana lessons'
        : a.kind === 'kanji'
          ? `the ${a.kanji.level} lessons`
          : a.kind === 'word'
            ? `the ${a.level} lessons`
            : a.kind === 'form' || a.kind === 'exception'
              ? 'the verb form lessons'
              : `the ${a.level} grammar lessons`
    return `You’ll meet it in ${lessons}.`
  }
  if (t.state === 'known')
    return placed(i)
      ? 'You knew it in a level check. You’ll still see it in a review sometimes.'
      : `You know it well. Next review ${when(i.dueAt, now)}.`
  return `Next review ${when(i.dueAt, now)}. Each right answer fills it a bit more.`
}

/** Five steps, filled as far as the tile is. */
function Meter({ tile }: { tile: Tile }) {
  const n = tile.state === 'known' ? FILL_LEVELS : fillLevel(tile.item)
  return (
    <span aria-hidden="true" className="flex w-[110px] gap-1">
      {Array.from({ length: FILL_LEVELS }, (_, i) => (
        <span key={i} className={cn('h-1.5 flex-1 rounded-full', i < n ? (tile.state === 'known' ? 'bg-mastered' : 'bg-learning') : 'bg-border')} />
      ))}
    </span>
  )
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="mt-5 mb-1 text-base font-bold">{title}</h3>
      {children}
    </section>
  )
}

/** Japanese with its furigana, or plain when it has no kanji. */
const Ja = ({ text }: { text: Furigana }) => <Pieces text={text} />

/** A line such as "にち  on  ·  毎日" with まいにち over 毎日. */
function Line({ ja, about, end }: { ja: React.ReactNode; about?: string; end?: React.ReactNode }) {
  return (
    <p className="flex items-baseline gap-3 py-1 leading-[2.1]">
      <span lang="ja" className="font-jp text-xl font-bold">
        {ja}
      </span>
      {about && <span className="text-base text-muted-foreground">{about}</span>}
      {end && (
        <span lang="ja" className="ml-auto text-right font-jp text-base text-muted-foreground">
          {end}
        </span>
      )}
    </p>
  )
}

function MiniRow({ text, item, about }: { text: string; item: ItemProgress | undefined; about: string }) {
  return (
    <p className="flex items-center gap-3 py-1">
      <ItemTile text={text} level={fillLevel(item)} className="size-9 text-xl" />
      <span className="text-base">{about}</span>
      <span className="ml-auto text-base text-muted-foreground">{STATE_NAME[itemState(item)]}</span>
    </p>
  )
}

function Body({ tile, progress }: { tile: Tile; progress: Progress }) {
  const a = tile.about
  const grammar = useGrammar(a.kind === 'grammar')
  if (a.kind === 'kana')
    return (
      <>
        {a.kana.example && (
          <Part title="Example">
            <Line ja={a.kana.example.kana} about={cap(a.kana.example.meaning)} />
          </Part>
        )}
        {a.twin && (
          <Part title={a.kana.script === 'hiragana' ? 'Katakana twin' : 'Hiragana twin'}>
            <MiniRow text={a.twin.text} item={a.twin.item} about={a.twin.text} />
          </Part>
        )}
      </>
    )
  if (a.kind === 'kanji') {
    const words: { id: string; word: string; reading: string; meaning: string; furigana?: Furigana }[] = [
      ...course.words
        .filter((w) => w.kanji.includes(a.kanji.char))
        .map((w) => ({ id: w.id, word: w.word, reading: w.reading, meaning: w.meaning, furigana: w.furigana })),
      ...Object.entries(course.covered)
        .filter(([, c]) => c === a.kanji.char)
        .flatMap(([id]) => (course.coveredWords[id] ? [{ id, ...course.coveredWords[id] }] : [])),
    ].slice(0, 3)
    return (
      <>
        <Part title="Readings">
          {a.kanji.readings.map((r) => (
            <Line
              key={r.kind + r.kana}
              ja={r.kana}
              about={r.kind}
              end={r.example ? <Ja text={r.example.furigana ?? furiganaOf(r.example.word, r.example.reading)} /> : undefined}
            />
          ))}
        </Part>
        {words.length > 0 && (
          <Part title="Words with it">
            {words.map((w) => (
              <Line key={w.id} ja={<Ja text={w.furigana ?? furiganaOf(w.word, w.reading)} />} about={cap(w.meaning)} />
            ))}
          </Part>
        )}
      </>
    )
  }
  if (a.kind === 'word') {
    const kanji = a.chars.flatMap((c) => course.kanji.filter((k) => k.char === c))
    return kanji.length ? (
      <Part title="Made from">
        {kanji.map((k) => (
          <MiniRow key={k.char} text={k.char} item={progress.items[kanjiId(k.char)]} about={cap(k.meaning)} />
        ))}
      </Part>
    ) : null
  }
  if (a.kind === 'form') {
    const eat = verbByWord('食べる')
    return (
      <Part title="With 食べる">
        <Line ja={eat ? <Ja text={conjugate(eat, a.form.key).furigana} /> : `〜${a.form.ending}`} about={cap(a.form.use)} />
      </Part>
    )
  }
  if (a.kind === 'exception') {
    const { verb, forms } = a.exception
    // する and 来る change in every form: three show how. The others break the rule in one or two.
    const shown: FormKey[] = forms.length > 3 ? ['masu', 'nai', 'te'] : forms
    return (
      <Part title="Its own forms">
        {shown.map((f) => {
          const rule = byRule(verb, f)
          const right = conjugate(verb, f)
          return (
            <Line
              key={f}
              ja={<Ja text={right.furigana} />}
              about={cap(FORM_NAMES[f])}
              end={rule.kana !== right.kana ? <s><Ja text={rule.furigana} /></s> : undefined}
            />
          )
        })}
      </Part>
    )
  }
  const g = grammar?.find((p) => p.id === a.id)
  const ex = g?.examples[0]
  return ex ? (
    <Part title="Example">
      <p lang="ja" className="font-jp text-xl leading-[2.1] font-bold">
        <Ja text={ex.furigana} />
      </p>
      <p className="text-base text-muted-foreground">{ex.en}</p>
    </Part>
  ) : null
}

function heading(t: Tile, grammarMeaning: string | undefined): { title: string; sub: string } {
  const a = t.about
  switch (a.kind) {
    case 'kana':
      return { title: cap(a.kana.romaji), sub: `${cap(a.kana.script)}, ${rowName(a.kana)} row` }
    case 'kanji':
      return { title: cap(a.kanji.meaning), sub: `${a.kanji.level} kanji` }
    case 'word':
      // The reading is over the word’s kanji already; a word with none reads as it is written.
      return { title: cap(a.meaning || t.text), sub: [!t.furigana && a.reading !== t.text && a.reading, `${a.level} word`].filter(Boolean).join(' · ') }
    case 'form':
      return { title: cap(a.form.name), sub: 'Verb form' }
    case 'exception':
      return { title: cap(a.exception.verb.meaning), sub: 'Verb exception' }
    case 'grammar':
      return { title: cap(grammarMeaning ?? a.pattern), sub: `${a.level} grammar` }
  }
}

/** How far a swipe must go to step, and how far it can pull past either end before it resists. */
const SWIPE = 60

/**
 * Tap a tile: a half sheet with what it is and how well it is known. ‹ and › (or a swipe, or the arrow keys)
 * step through `tiles`, the section in the order its page shows it.
 */
export function TileSheet({
  tile,
  tiles,
  progress,
  onStep,
  onClose,
}: {
  tile: Tile | null
  tiles: Tile[]
  progress: Progress
  onStep: (t: Tile) => void
  onClose: () => void
}) {
  const grammar = useGrammar(tile?.about.kind === 'grammar')
  const at = tile ? tiles.findIndex((t) => t.key === tile.key) : -1
  const [dir, setDir] = useState<1 | -1 | 0>(0)
  const [drag, setDrag] = useState(0)
  const swipe = useRef<{ x: number; y: number; t: number; on: boolean | null } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  const step = (by: 1 | -1) => {
    const next = tiles[at + by]
    if (at < 0 || !next) return
    setDir(by)
    onStep(next)
    if (scroller.current) scroller.current.scrollTop = 0
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    swipe.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, on: null }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = swipe.current
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    // Decide once, after a few pixels, whether this is a sideways swipe or a scroll.
    if (s.on === null && Math.hypot(dx, dy) > 8) s.on = Math.abs(dx) > Math.abs(dy) * 1.2
    if (!s.on) return
    // Past either end it follows the finger less and less, so it can’t go anywhere.
    const end = (dx > 0 && at <= 0) || (dx < 0 && at >= tiles.length - 1)
    setDrag(end ? dx / 4 : dx)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s?.on) return setDrag(0)
    const dx = e.clientX - s.x
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - s.t) > 0.5 && Math.abs(dx) > 20
    setDrag(0)
    if (Math.abs(dx) > SWIPE || fast) step(dx < 0 ? 1 : -1)
  }

  return (
    <Sheet open={tile !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[88dvh] gap-0 px-0 pt-0 pb-7"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
      >
        <div
          ref={scroller}
          className="min-h-0 touch-pan-y overflow-x-hidden overflow-y-auto px-5 pt-5"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            swipe.current = null
            setDrag(0)
          }}
        >
          {tile && (
            <div
              key={tile.key}
              className={cn(dir !== 0 && 'animate-step', drag === 0 && 'transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]')}
              style={{ '--step': `${dir * 24}px`, transform: drag ? `translateX(${drag}px)` : undefined } as React.CSSProperties}
            >
              <Content
                tile={tile}
                position={tiles.length > 1 && at >= 0 ? `${at + 1} / ${tiles.length}` : undefined}
                progress={progress}
                grammarMeaning={tile.about.kind === 'grammar' ? grammar?.find((g) => g.id === (tile.about as { id: string }).id)?.meaning : undefined}
              />
            </div>
          )}
        </div>
        <div className="mt-5 flex shrink-0 items-center gap-3 px-5">
          {tiles.length > 1 && <StepButton by={-1} disabled={at <= 0} onStep={step} />}
          <SheetClose asChild>
            <Button variant="secondary" className="h-13 flex-1 rounded-full text-base font-bold">
              Close
            </Button>
          </SheetClose>
          {tiles.length > 1 && <StepButton by={1} disabled={at < 0 || at >= tiles.length - 1} onStep={step} />}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function StepButton({ by, disabled, onStep }: { by: 1 | -1; disabled: boolean; onStep: (by: 1 | -1) => void }) {
  const Icon = by === 1 ? ChevronRight : ChevronLeft
  return (
    <Button
      variant="secondary"
      aria-label={by === 1 ? 'Next' : 'Previous'}
      disabled={disabled}
      onClick={() => onStep(by)}
      className="size-13 shrink-0 rounded-full disabled:opacity-35"
    >
      <Icon className="size-5" strokeWidth={2.5} aria-hidden="true" />
    </Button>
  )
}

function Content({ tile, position, progress, grammarMeaning }: { tile: Tile; position?: string; progress: Progress; grammarMeaning?: string }) {
  const { title, sub } = heading(tile, grammarMeaning)
  const [now] = useState(() => Date.now())
  const long = [...tile.text].length > 1
  return (
    <>
      <div className="flex items-center gap-4">
        <ItemTile
          text={tile.text}
          furigana={tile.furigana}
          level={fillLevel(tile.item)}
          className={cn(
            'h-[76px] shrink-0',
            long ? 'min-w-[76px] px-3 text-3xl' : 'w-[76px] text-4xl',
            [...tile.text].length > 3 && 'text-xl',
            tile.furigana && 'leading-[2.3]',
          )}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <SheetTitle className="text-2xl leading-tight">{title}</SheetTitle>
          <SheetDescription className="text-base">{sub}</SheetDescription>
        </div>
        {position && <span className="ml-auto self-start pt-1 text-base whitespace-nowrap text-muted-foreground tabular-nums">{position}</span>}
      </div>
      <div className="mt-4 flex flex-col gap-1.5 rounded-2xl bg-background px-4 py-3">
        <p className="flex items-center justify-between">
          <span className="text-base font-bold">{STATE_NAME[tile.state]}</span>
          {tile.state !== 'new' && <Meter tile={tile} />}
        </p>
        <p className="text-base text-muted-foreground">{statusLine(tile, now)}</p>
      </div>
      <Body tile={tile} progress={progress} />
    </>
  )
}
