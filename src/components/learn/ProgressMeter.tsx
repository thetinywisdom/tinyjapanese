import { Progress } from '@/components/ui/progress'

/**
 * What it counts on the left ("N5 kanji"), learned of total in grey on the right ("23 / 79"), and a bar
 * (design system: counts read learned of total). Given `from`, the bar grows from that count.
 */
export function ProgressMeter({ done, from, total, text }: { done: number; from?: number; total: number; text: string }) {
  const pct = (n: number) => (total ? (n / total) * 100 : 0)
  return (
    <div className="grid gap-2">
      <p aria-hidden="true" className="flex items-baseline justify-between gap-3 text-base font-medium">
        <span>{text}</span>{' '}
        <span className="font-normal text-muted-foreground tabular-nums">
          {done} / {total}
        </span>
      </p>
      <Progress value={pct(done)} from={from === undefined ? undefined : pct(from)} aria-label={`${text}: ${done} of ${total}`} className="h-2" />
    </div>
  )
}
