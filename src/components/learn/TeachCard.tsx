import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import course from '@/content/course'
import type { CourseKanji } from '@/content/types'
import { cn } from '@/lib/utils'
import { ItemTile } from './ItemTile'
import { Parts, Readings } from './KanjiFacts'
import { Pieces } from './Ruby'

/** A new kanji. Its tile is the one it gets on the Progress page; `fresh` unlocks it, the first time the card shows. */
export function TeachCard({ kanji, fresh = false }: { kanji: CourseKanji; fresh?: boolean }) {
  const sentence = course.examples[kanji.char]?.[0]
  return (
    <Card className="gap-3 rounded-3xl px-5 py-5">
      <div className="flex flex-col items-center gap-2">
        <ItemTile text={kanji.char} level={1} effect={fresh ? { kind: 'unlock' } : undefined} className="size-32 rounded-[30px] text-[76px] leading-none" />
        <p className={cn('text-[13px] font-extrabold text-primary', fresh && 'animate-rise [animation-delay:550ms]')}>Unlocked · level 1 of 5</p>
      </div>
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
          <div data-sentence>
            <p lang="ja" className="font-jp text-[17px] leading-loose">
              {sentence.furigana ? <Pieces text={sentence.furigana} /> : sentence.ja}
            </p>
            <p className="text-[13px] text-muted-foreground">{sentence.en}</p>
          </div>
        </>
      )}
    </Card>
  )
}
