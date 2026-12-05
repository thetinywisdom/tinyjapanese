import { useId } from 'react'
import { Progress } from '@/components/ui/progress'

/** "23 of 79 N5 kanji learned", with a bar. */
export function KanjiProgress({ learned, total }: { learned: number; total: number }) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <p id={id} className="text-sm font-bold">
        {learned} of {total} N5 kanji learned
      </p>
      <Progress value={total ? (learned / total) * 100 : 0} aria-labelledby={id} className="h-2" />
    </div>
  )
}
