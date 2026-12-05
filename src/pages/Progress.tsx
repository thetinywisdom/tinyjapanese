import { ItemTile, TILE_STATES } from '@/components/learn/ItemTile'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import course from '@/content/course'
import kana from '@/content/kana-course'
import { counts } from '@/learn/counts'
import { kanaId, kanjiId } from '@/learn/questions'
import { FILL_LEVELS, fillLevel, itemState } from '@/learn/schedule'
import type { Progress as ProgressDoc } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'

const STATES = {
  new: { ...TILE_STATES.new, means: 'not learned yet', sample: 0 },
  learning: { ...TILE_STATES.learning, means: 'fills up as you get it right in reviews', sample: 2 },
  known: { ...TILE_STATES.known, means: 'comes back only every 3 weeks or more', sample: FILL_LEVELS },
} as const

/** Every item of one kind as a tile, in teaching order. */
function Grid({ name, chars, id, progress }: { name: string; chars: string[]; id: (c: string) => string; progress: ProgressDoc }) {
  return (
    <ul aria-label={name} className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2">
      {chars.map((c) => {
        const item = progress.items[id(c)]
        const s = STATES[itemState(item)]
        return (
          <li key={c}>
            <ItemTile
              text={c}
              level={fillLevel(item)}
              label={`${c}, ${s.label}`}
              className={`aspect-square ${[...c].length > 1 ? 'text-lg' : 'text-2xl'}`}
            />
          </li>
        )
      })}
    </ul>
  )
}

const section = 'text-lg font-extrabold'

/** How far through kana and N5 the learner is. Shows what is learned, never what is owed. */
export default function Progress() {
  const { progress } = useProgress()
  const c = counts(course, progress)
  const showKana = progress.settings.startLevel === 'kana' || c.kanaLearned > 0
  const script = (s: string) => kana.filter((k) => k.script === s).map((k) => k.char)
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pb-8 sm:px-6">
      <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em]">Progress</h1>
      <div className="grid gap-4">
        {showKana && <ProgressMeter done={c.kanaLearned} total={c.kanaTotal} text="kana learned" />}
        <ProgressMeter done={c.kanjiLearned} total={c.kanjiTotal} text="N5 kanji learned" />
        <ProgressMeter done={c.wordsKnown} total={c.wordsTotal} text="words you can read" />
      </div>
      {showKana && (
        <>
          <h2 className={section}>Hiragana</h2>
          <Grid name="Hiragana" chars={script('hiragana')} id={kanaId} progress={progress} />
          <h2 className={section}>Katakana</h2>
          <Grid name="Katakana" chars={script('katakana')} id={kanaId} progress={progress} />
          <h2 className={section}>N5 kanji</h2>
        </>
      )}
      <Grid name="N5 kanji" chars={course.kanji.map((k) => k.char)} id={kanjiId} progress={progress} />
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
