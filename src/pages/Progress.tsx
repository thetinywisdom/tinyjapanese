import { ProgressMeter } from '@/components/learn/ProgressMeter'
import course from '@/content/course'
import { counts } from '@/learn/counts'
import { kanjiId } from '@/learn/questions'
import { itemState } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const STATES = {
  new: { label: 'not started', tile: 'border border-dashed border-muted-foreground text-muted-foreground' },
  learning: { label: 'learning', tile: 'bg-secondary' },
  known: { label: 'well known', tile: 'bg-primary/18 border-b-[3px] border-primary' },
} as const

const tileBase = 'flex aspect-square items-center justify-center rounded-xl font-jp text-2xl'

/** How far through N5 the learner is. Shows what is learned, never what is owed. */
export default function Progress() {
  const { progress } = useProgress()
  const c = counts(course, progress)
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pb-8 sm:px-6">
      <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em]">Progress</h1>
      <div className="grid gap-4">
        <ProgressMeter done={c.kanjiLearned} total={c.kanjiTotal} text="N5 kanji learned" />
        <ProgressMeter done={c.wordsKnown} total={c.wordsTotal} text="words you can read" />
      </div>
      <ul aria-label="N5 kanji" className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2">
        {course.kanji.map((k) => {
          const s = STATES[itemState(progress.items[kanjiId(k.char)])]
          return (
            <li key={k.char}>
              <span role="img" lang="ja" aria-label={`${k.char}, ${s.label}`} className={cn(tileBase, s.tile)}>
                {k.char}
              </span>
            </li>
          )
        })}
      </ul>
      <ul aria-label="What the tiles mean" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {Object.values(STATES).map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span aria-hidden="true" className={cn(tileBase, s.tile, 'size-6 text-sm')} />
            <span>{s.label[0].toUpperCase() + s.label.slice(1)}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
