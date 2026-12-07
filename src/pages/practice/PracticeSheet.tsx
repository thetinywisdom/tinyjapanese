import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { Question } from '@/learn/questions'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useProgress } from '@/lib/progress/useProgress'
import { Chips } from '../progress/Chips'
import { AREAS, sections, type Area, type Section } from '../progress/sections'

// Verb forms and grammar keep their own questions (make the form, fill the gap): they come with All.
export type Ask = 'reading' | 'meaning'
export const ASKS: { value: Ask; label: string }[] = [
  { value: 'reading', label: 'Reading' },
  { value: 'meaning', label: 'Meaning' },
]
/** The questions each kind asks for. */
export const ASKED: Record<Ask, Question['type'][]> = {
  reading: ['reading', 'word-reading', 'kana-sound', 'kana-pick'],
  meaning: ['meaning'],
}

/** What each kind of section can ask. */
function asksOf(s: Section): Ask[] {
  if (s.area === 'kana') return ['reading']
  if (s.area === 'verbs') return []
  if (s.area === 'grammar') return ['meaning']
  return ['reading', 'meaning']
}

export interface PracticePick {
  areas: Area[]
  asks: Ask[]
}

/** Learned tiles a pick covers: only what's been taught can be practiced. */
export function practiceCount(all: Section[], p: PracticePick): number {
  return all
    .filter((s) => (!p.areas.length || p.areas.includes(s.area)) && (!p.asks.length || asksOf(s).some((a) => p.asks.includes(a))))
    .reduce((ids, s) => {
      // A word taught on its kanji's card shares the kanji's item: count each item once.
      for (const t of s.tiles) if (t.item) ids.add(t.item.id)
      return ids
    }, new Set<string>()).size
}

export function PracticeSheet({ open, onOpenChange, initial }: { open: boolean; onOpenChange: (o: boolean) => void; initial?: PracticePick }) {
  const { progress } = useProgress()
  const all = sections(progress)
  const [pick, setPick] = useState<PracticePick>(initial ?? { areas: [], asks: [] })
  const n = practiceCount(all, pick)
  const navigate = useNavigate()
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className="max-h-[90dvh] gap-0 px-5 pt-3 pb-6">
        <span aria-hidden="true" className="mx-auto mb-2 h-1 w-9 shrink-0 rounded-full bg-border" />
        <div className="flex min-h-0 flex-col overflow-y-auto">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-2xl">What to practice</SheetTitle>
            <Button
              variant="ghost"
              size="sm"
              disabled={!pick.areas.length && !pick.asks.length}
              onClick={() => setPick({ areas: [], asks: [] })}
              className="relative text-muted-foreground after:absolute after:-inset-y-1.5"
            >
              Reset
            </Button>
          </div>
          <SheetDescription className="sr-only">Pick areas and kinds of question, then start.</SheetDescription>
          <h3 className="mt-4 mb-2 text-base font-bold">Area</h3>
          <Chips<Area>
            name="Area"
            options={AREAS}
            picked={pick.areas}
            count={(a) => practiceCount(all, { ...pick, areas: a ? [a] : [] })}
            onChange={(areas) => setPick({ ...pick, areas })}
          />
          <h3 className="mt-5 mb-2 text-base font-bold">Questions</h3>
          <Chips<Ask>
            name="Questions"
            options={ASKS}
            picked={pick.asks}
            count={(a) => practiceCount(all, { ...pick, asks: a ? [a] : [] })}
            onChange={(asks) => setPick({ ...pick, asks })}
          />
        </div>
        <Button
          disabled={n === 0}
          onClick={() => navigate(`/practice?area=${pick.areas.join(',')}&ask=${pick.asks.join(',')}`)}
          className="mt-5 h-[52px] w-full shrink-0 rounded-full bg-foreground text-base font-bold text-background hover:bg-foreground/90"
        >
          Practice {n.toLocaleString()} {n === 1 ? 'tile' : 'tiles'}
        </Button>
      </SheetContent>
    </Sheet>
  )
}
