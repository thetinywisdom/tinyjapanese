import { useId } from 'react'
import { Progress } from '@/components/ui/progress'

/** A line such as "23 of 79 N5 kanji learned", with a bar. Given `from`, the bar grows from that count. */
export function ProgressMeter({ done, from, total, text }: { done: number; from?: number; total: number; text: string }) {
  const pct = (n: number) => (total ? (n / total) * 100 : 0)
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <p id={id} className="text-base font-bold">
        {done} of {total} {text}
      </p>
      <Progress value={pct(done)} from={from === undefined ? undefined : pct(from)} aria-labelledby={id} className="h-2" />
    </div>
  )
}
