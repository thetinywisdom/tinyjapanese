import { useId, useState } from 'react'
import { Link } from 'react-router'
import { ItemRow } from '@/components/learn/ItemRow'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import course from '@/content/course'
import { counts } from '@/learn/counts'
import { describeItems } from '@/learn/describe'
import { courseItem, nextLesson } from '@/learn/lesson'
import { pickRound } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'

const bigButton = 'h-12 w-full rounded-full text-[15px] font-bold'

function HomeCard({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId()
  return (
    <Card role="region" aria-labelledby={id} className="gap-3 rounded-3xl px-5 py-5">
      <CardTitle id={id} role="heading" aria-level={2} className="text-lg font-extrabold">
        {title}
      </CardTitle>
      {children}
    </Card>
  )
}

export default function Home() {
  const { progress } = useProgress()
  const [now] = useState(() => Date.now())
  const upcoming = nextLesson(course, progress)
  const round = pickRound(Object.values(progress.items).filter((i) => courseItem(course, i.id)), now)
  const ready = round.length > 0
  const readyKinds = [round.some((i) => i.id.startsWith('kanji:')) && 'kanji', round.some((i) => i.id.startsWith('word:')) && 'words'].filter(Boolean)
  const { kanjiLearned, kanjiTotal } = counts(course, progress)

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-4 pb-8 sm:px-6">
      <h1 className="sr-only">Tiny Japanese</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <HomeCard title="Learn new">
          {upcoming.length ? (
            <>
              <CardDescription className="-mt-2">Your next {describeItems(upcoming)}</CardDescription>
              <ItemRow items={upcoming} />
              <Button asChild className={`${bigButton} mt-auto`}>
                <Link to="/learn">Start lesson</Link>
              </Button>
            </>
          ) : (
            <CardDescription className="-mt-2">You've learned every N5 kanji and word. N4 is coming.</CardDescription>
          )}
        </HomeCard>
        <HomeCard title="Review">
          {ready ? (
            <>
              <CardDescription className="-mt-2">Some {readyKinds.join(' and ')} are ready to review</CardDescription>
              <Button asChild variant="secondary" className={`${bigButton} mt-auto`}>
                <Link to="/review">Start a round</Link>
              </Button>
            </>
          ) : (
            <CardDescription className="-mt-2">Nothing to review right now</CardDescription>
          )}
        </HomeCard>
      </div>
      <ProgressMeter done={kanjiLearned} total={kanjiTotal} text="N5 kanji learned" />
      <p className="mt-4 text-center text-[13px] text-muted-foreground">Can't read kana yet? Kana lessons are coming next.</p>
    </main>
  )
}
