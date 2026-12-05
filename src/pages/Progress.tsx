import { ItemTile, TILE_STATES } from '@/components/learn/ItemTile'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import course from '@/content/course'
import { counts } from '@/learn/counts'
import { kanjiId } from '@/learn/questions'
import { FILL_LEVELS, fillLevel, itemState } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'

const STATES = {
  new: { ...TILE_STATES.new, means: 'not learned yet', sample: 0 },
  learning: { ...TILE_STATES.learning, means: 'fills up as you get it right in reviews', sample: 2 },
  known: { ...TILE_STATES.known, means: 'comes back only every 3 weeks or more', sample: FILL_LEVELS },
} as const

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
          const item = progress.items[kanjiId(k.char)]
          const s = STATES[itemState(item)]
          return (
            <li key={k.char}>
              <ItemTile text={k.char} level={fillLevel(item)} label={`${k.char}, ${s.label}`} className="aspect-square text-2xl" />
            </li>
          )
        })}
      </ul>
      <ul aria-label="What the tiles mean" className="grid gap-3 text-sm sm:grid-cols-3">
        {Object.values(STATES).map((s) => (
          <li key={s.label} className="flex items-center gap-3">
            {/* A sample tile, drawn exactly like the ones in the grid. */}
            <span aria-hidden="true" className="shrink-0">
              <ItemTile text="字" level={s.sample} className="size-10 text-lg" />
            </span>
            <span>
              <span className="block font-semibold">{s.label[0].toUpperCase() + s.label.slice(1)}</span>
              <span className="block text-muted-foreground">{s.means}</span>
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
