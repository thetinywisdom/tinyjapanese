import { useId } from 'react'
import { Progress } from '@/components/ui/progress'

/** A line such as "23 of 79 N5 kanji learned", with a bar. */
export function ProgressMeter({ done, total, text }: { done: number; total: number; text: string }) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <p id={id} className="text-sm font-bold">
        {done} of {total} {text}
      </p>
      <Progress value={total ? (done / total) * 100 : 0} aria-labelledby={id} className="h-2" />
    </div>
  )
}
