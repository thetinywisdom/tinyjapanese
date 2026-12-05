import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import course from '@/content/course'
import type { Word } from '@/content/types'

export function WordCard({ word }: { word: Word }) {
  const kanji = word.kanji.map((c) => course.kanji.find((k) => k.char === c)).filter((k) => k !== undefined)
  return (
    <Card className="gap-3 rounded-3xl px-5 py-5">
      <p lang="ja" className="text-center font-jp text-[56px] leading-tight">
        {word.word}
      </p>
      <p lang="ja" className="text-center font-jp text-lg text-muted-foreground">
        {word.reading}
      </p>
      <p className="text-center text-xl font-extrabold">{word.meaning}</p>
      <Separator />
      <ul aria-label="Kanji in this word" className="flex flex-wrap gap-2">
        {kanji.map((k) => (
          <li key={k.char} className="flex items-baseline gap-1.5 rounded-xl bg-secondary px-2.5 py-1.5 text-sm">
            <span lang="ja" className="font-jp text-lg">
              {k.char}
            </span>
            {k.meaning}
          </li>
        ))}
      </ul>
    </Card>
  )
}
