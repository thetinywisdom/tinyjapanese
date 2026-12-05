import { ItemTile, TILE_STATES } from '@/components/learn/ItemTile'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import course from '@/content/course'
import kana from '@/content/kana-course'
import { COURSE_LEVELS, useAllLevels } from '@/content/levels'
import { JLPT_LEVELS } from '@/content/types'
import { counts } from '@/learn/counts'
import { kanaId, kanjiId } from '@/learn/questions'
import { FORMS, formId, formsLearned } from '@/learn/verbs'
import { GRAMMAR_LEVELS } from '@/content/grammar'
import { grammarCounts } from '@/learn/grammar'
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

/** How far through kana and each level the learner is. Shows what is learned, never what is owed. */
export default function Progress() {
  const { progress } = useProgress()
  // Every level is shown; N4 and N3 join once they load.
  useAllLevels(true)
  const kanaCount = counts(course, progress)
  const showKana = progress.settings.startLevel === 'kana' || kanaCount.kanaLearned > 0
  const script = (s: string) => kana.filter((k) => k.script === s).map((k) => k.char)
  const start = progress.settings.startLevel
  const from = start && start !== 'kana' ? JLPT_LEVELS.indexOf(start) : 0
  const levels = COURSE_LEVELS.filter((l) => course.kanji.some((k) => k.level === l))
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pb-8 sm:px-6">
      <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em]">Progress</h1>
      {showKana && (
        <section aria-labelledby="progress-kana" className="flex flex-col gap-4">
          <h2 id="progress-kana" className={section}>
            Kana
          </h2>
          <ProgressMeter done={kanaCount.kanaLearned} total={kanaCount.kanaTotal} text="kana learned" />
          <Grid name="Hiragana" chars={script('hiragana')} id={kanaId} progress={progress} />
          <Grid name="Katakana" chars={script('katakana')} id={kanaId} progress={progress} />
        </section>
      )}
      {levels.map((level) => {
        const c = counts(course, progress, level)
        const skipped = JLPT_LEVELS.indexOf(level) < from
        return (
          <section key={level} aria-labelledby={`progress-${level}`} className="flex flex-col gap-4">
            <h2 id={`progress-${level}`} className={section}>
              {level}
            </h2>
            {skipped && (
              <p className="-mt-2 text-sm text-muted-foreground">You started at {start}, so lessons treat these kanji as known.</p>
            )}
            <div className="grid gap-4">
              <ProgressMeter done={c.kanjiLearned} total={c.kanjiTotal} text={`${level} kanji learned`} />
              <ProgressMeter done={c.wordsKnown} total={c.wordsTotal} text={`${level} words you can read`} />
            </div>
            <Grid
              name={`${level} kanji`}
              chars={course.kanji.filter((k) => k.level === level).map((k) => k.char)}
              id={kanjiId}
              progress={progress}
            />
          </section>
        )
      })}
      {start !== 'kana' || Object.keys(progress.items).some((id) => id.startsWith('form:')) ? (
        <section aria-labelledby="progress-verbs" className="flex flex-col gap-4">
          <h2 id="progress-verbs" className={section}>
            Verb forms
          </h2>
          <ProgressMeter done={formsLearned(progress)} total={FORMS.length} text="verb forms learned" />
          <ul aria-label="Verb forms" className="flex flex-wrap gap-2">
            {FORMS.map((f) => {
              const item = progress.items[formId(f.key)]
              return (
                <li key={f.key}>
                  <ItemTile
                    text={f.ending}
                    level={fillLevel(item)}
                    label={`${f.name}, ${f.ending}, ${STATES[itemState(item)].label}`}
                    className="h-12 min-w-12 px-3 text-lg"
                  />
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}
      {start !== 'kana' || Object.keys(progress.items).some((id) => id.startsWith('grammar:')) ? (
        <section aria-labelledby="progress-grammar" className="flex flex-col gap-4">
          <h2 id="progress-grammar" className={section}>
            Grammar
          </h2>
          <div className="grid gap-4">
            {GRAMMAR_LEVELS.map((l) => {
              const g = grammarCounts(progress, l)
              return <ProgressMeter key={l} done={g.learned} total={g.total} text={`${l} grammar patterns learned`} />
            })}
          </div>
        </section>
      ) : null}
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
