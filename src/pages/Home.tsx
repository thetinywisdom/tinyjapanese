import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

/** A sample teach card: what a learner sees before any question. */
function SampleTeachCard() {
  return (
    <Card className="gap-5 rounded-3xl bg-background p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <Badge variant="secondary">New kanji · N5</Badge>
        <span className="text-xs font-semibold text-muted-foreground">Learn first, then try</span>
      </div>
      <CardContent className="flex flex-col items-center gap-5 p-0">
        <span lang="ja" className="font-jp text-[80px] leading-none font-bold">
          買
        </span>
        <span className="text-lg font-bold">buy</span>
        <Separator />
        <dl className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
          <dt className="font-semibold text-muted-foreground">kun</dt>
          <dd lang="ja" className="font-jp">
            か(う) · 買う <span className="text-muted-foreground">かう, to buy</span>
          </dd>
          <dt className="font-semibold text-muted-foreground">on</dt>
          <dd lang="ja" className="font-jp">
            ばい · 売買 <span className="text-muted-foreground">ばいばい, trade</span>
          </dd>
        </dl>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  return (
    <main className="px-2 pb-8 sm:px-4">
      <section className="mx-auto w-full max-w-[1376px] rounded-[32px] border bg-card px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <p className="text-sm font-semibold text-muted-foreground">
              <span lang="ja" className="font-jp font-medium text-foreground dark:text-primary">
                こつこつ
              </span>{' '}
              · little by little
            </p>
            <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance sm:text-[56px]">
              Tiny Japanese
              <span className="block text-muted-foreground">Learn one kanji. Then decide if you want five more.</span>
            </h1>
            <p className="max-w-[460px] text-lg leading-[1.6] font-medium text-muted-foreground">
              Learn Japanese from zero to N1, at your own pace. Free, no signup, and it works offline.
            </p>
            <Button asChild size="lg" className="rounded-full px-6">
              <Link to="/learn">Start</Link>
            </Button>
          </div>
          <SampleTeachCard />
        </div>
      </section>
    </main>
  )
}
