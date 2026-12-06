import { useState } from 'react'
import { ItemTile } from '@/components/learn/ItemTile'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import course from '@/content/course'
import { useGrammar } from '@/content/grammar'
import kana from '@/content/kana-course'
import type { Kana } from '@/content/types'
import { verbByWord } from '@/content/verbs'
import { kanjiId } from '@/learn/questions'
import { DAY, FILL_LEVELS, fillLevel, itemState, PLACED_STREAK } from '@/learn/schedule'
import { conjugate } from '@/learn/verbs'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { cn } from '@/lib/utils'
import { cap, STATE_NAME } from './parts'
import type { Tile } from './sections'

/** The sound a kana's row is named by: a, ka… n, kya. */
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

function statusLine(t: Tile, now: number): string {
  const i = t.item
  if (!i) {
    const a = t.about
    const lessons =
      a.kind === 'kana'
        ? 'the kana lessons'
        : a.kind === 'kanji'
          ? `the ${a.kanji.level} lessons`
          : a.kind === 'word'
            ? `the ${a.level} lessons`
            : a.kind === 'form'
              ? 'the verb form lessons'
              : `the ${a.level} grammar lessons`
    return `You'll meet it in ${lessons}.`
  }
  if (t.state === 'known')
    return placed(i)
      ? 'You knew it in a placement test. It comes back now and then.'
      : `Comes back now and then. Next ${when(i.dueAt, now)}.`
  return `Next review ${when(i.dueAt, now)}. Each right answer fills it a bit more.`
}

/** Five steps, filled as far as the tile is. */
function Meter({ tile }: { tile: Tile }) {
  const n = tile.state === 'known' ? FILL_LEVELS : fillLevel(tile.item)
  return (
    <span aria-hidden="true" className="flex w-[110px] gap-1">
      {Array.from({ length: FILL_LEVELS }, (_, i) => (
        <span key={i} className={cn('h-1.5 flex-1 rounded-full', i < n ? (tile.state === 'known' ? 'bg-correct' : 'bg-primary/40') : 'bg-border')} />
      ))}
    </span>
  )
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="mt-4 mb-1 text-[13px] font-bold text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}

/** A line such as "にち  on  ·  毎日 まいにち". */
function Line({ ja, about, end }: { ja: string; about?: string; end?: string }) {
  return (
    <p className="flex items-baseline gap-2.5 py-1.5">
      <span lang="ja" className="font-jp text-[17px] font-bold">
        {ja}
      </span>
      {about && <span className="text-sm text-muted-foreground">{about}</span>}
      {end && (
        <span lang="ja" className="ml-auto text-right font-jp text-[13px] text-muted-foreground">
          {end}
        </span>
      )}
    </p>
  )
}

function MiniRow({ text, item, about }: { text: string; item: ItemProgress | undefined; about: string }) {
  return (
    <p className="flex items-center gap-2.5 py-1">
      <ItemTile text={text} level={fillLevel(item)} className="size-9 text-[17px]" />
      <span className="text-sm">{about}</span>
      <span className="ml-auto text-[13px] text-muted-foreground">{STATE_NAME[itemState(item)]}</span>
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
    const words = [
      ...course.words.filter((w) => w.kanji.includes(a.kanji.char)).map((w) => ({ id: w.id, word: w.word, reading: w.reading, meaning: w.meaning })),
      ...Object.entries(course.covered)
        .filter(([, c]) => c === a.kanji.char)
        .flatMap(([id]) => (course.coveredWords[id] ? [{ id, ...course.coveredWords[id] }] : [])),
    ].slice(0, 3)
    return (
      <>
        <Part title="Readings">
          {a.kanji.readings.map((r) => (
            <Line key={r.kind + r.kana} ja={r.kana} about={r.kind} end={r.example ? `${r.example.word} ${r.example.reading}` : undefined} />
          ))}
        </Part>
        {words.length > 0 && (
          <Part title="Words with it">
            {words.map((w) => (
              <Line key={w.id} ja={w.word} about={w.reading} end={cap(w.meaning)} />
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
        <Line ja={eat ? conjugate(eat, a.form.key).written : a.form.ending} about={cap(a.form.use)} />
      </Part>
    )
  }
  const g = grammar?.find((p) => p.id === a.id)
  const ex = g?.examples[0]
  return ex ? (
    <Part title="Example">
      <p lang="ja" className="font-jp text-[17px] font-bold">
        {ex.ja}
      </p>
      <p className="text-sm text-muted-foreground">{ex.en}</p>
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
      return { title: cap(a.meaning || t.text), sub: [a.reading, `${a.level} word`].filter(Boolean).join(' · ') }
    case 'form':
      return { title: cap(a.form.name), sub: 'Verb form' }
    case 'grammar':
      return { title: cap(grammarMeaning ?? a.pattern), sub: `${a.level} grammar` }
  }
}

/** Tap a tile: a half sheet with what it is and how well it is known. */
export function TileSheet({ tile, progress, onClose }: { tile: Tile | null; progress: Progress; onClose: () => void }) {
  const grammar = useGrammar(tile?.about.kind === 'grammar')
  return (
    <Sheet open={tile !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" showCloseButton={false} className="max-h-[88dvh] gap-0 overflow-y-auto px-5 pt-5 pb-7">
        {tile && <Content tile={tile} progress={progress} grammarMeaning={tile.about.kind === 'grammar' ? grammar?.find((g) => g.id === (tile.about as { id: string }).id)?.meaning : undefined} />}
      </SheetContent>
    </Sheet>
  )
}

function Content({ tile, progress, grammarMeaning }: { tile: Tile; progress: Progress; grammarMeaning?: string }) {
  const { title, sub } = heading(tile, grammarMeaning)
  const [now] = useState(() => Date.now())
  const long = [...tile.text].length > 1
  return (
    <>
      <div className="flex items-center gap-4">
        <ItemTile
          text={tile.text}
          level={fillLevel(tile.item)}
          className={cn('h-[76px] shrink-0', long ? 'min-w-[76px] px-3 text-[26px]' : 'w-[76px] text-[38px]', [...tile.text].length > 3 && 'text-[20px]')}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <SheetTitle className="text-[22px] leading-tight">{title}</SheetTitle>
          <SheetDescription className="text-sm">{sub}</SheetDescription>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-1.5 rounded-2xl bg-background px-3.5 py-3">
        <p className="flex items-center justify-between">
          <span className="text-[15px] font-bold">{STATE_NAME[tile.state]}</span>
          {tile.state !== 'new' && <Meter tile={tile} />}
        </p>
        <p className="text-[13px] text-muted-foreground">{statusLine(tile, now)}</p>
      </div>
      <Body tile={tile} progress={progress} />
      <SheetClose asChild>
        <Button variant="secondary" className="mt-5 h-12 w-full shrink-0 rounded-full text-[15px] font-bold">
          Close
        </Button>
      </SheetClose>
    </>
  )
}
