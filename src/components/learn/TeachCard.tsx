import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import course from '@/content/course'
import type { CourseKanji } from '@/content/types'
import { Parts, Readings } from './KanjiFacts'

export function TeachCard({ kanji }: { kanji: CourseKanji }) {
  const sentence = course.examples[kanji.char]?.[0]
  return (
    <Card className="gap-3 rounded-3xl px-5 py-5">
      <p lang="ja" className="text-center font-jp text-[96px] leading-none">
        {kanji.char}
      </p>
      <p className="text-center text-xl font-extrabold">{kanji.meaning}</p>
      <Separator />
      <Readings kanji={kanji} />
      {kanji.parts.some((p) => p.char !== kanji.char) && (
        <>
          <Separator />
          <Parts kanji={kanji} />
        </>
      )}
      {sentence && (
        <>
          <Separator />
          <div>
            <p lang="ja" className="font-jp text-[17px]">
              {sentence.ja}
            </p>
            <p className="text-[13px] text-muted-foreground">{sentence.en}</p>
          </div>
        </>
      )}
    </Card>
  )
}
