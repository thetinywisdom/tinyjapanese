import { useId } from 'react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { Kana } from '@/content/types'
import { cn } from '@/lib/utils'
import { Highlighted } from './Highlighted'
import { ItemTile } from './ItemTile'

/** Where a kana stands on its own in a word: not the き inside きゃ. */
function spanOf(word: string, char: string) {
  const chars = [...word]
  const len = [...char].length
  for (let i = 0; i + len <= chars.length; i++) {
    const next = chars[i + len]
    if (chars.slice(i, i + len).join('') === char && !(next && 'ゃゅょャュョ'.includes(next)))
      return { start: i, end: i + len, sound: char }
  }
  return null
}

/** A new kana: its tile, its sound, and a word that uses it. Laid out like a kanji's teach card. */
export function KanaCard({ kana, fresh = false }: { kana: Kana; fresh?: boolean }) {
  const sound = useId()
  return (
    <Card className="gap-3 rounded-3xl px-5 py-5">
      <div className="flex flex-col items-center gap-2">
        <ItemTile
          text={kana.char}
          level={1}
          effect={fresh ? { kind: 'unlock' } : undefined}
          className="size-32 rounded-[30px] text-[76px] leading-none"
        />
        <p className={cn('text-[13px] font-extrabold text-primary', fresh && 'animate-rise [animation-delay:550ms]')}>
          Unlocked · level 1 of 5
        </p>
      </div>
      <div className="text-center">
        <p id={sound} className="text-[13px] text-muted-foreground">
          Sounds like
        </p>
        <p aria-labelledby={sound} className="text-[28px] leading-tight font-extrabold">
          {kana.romaji}
        </p>
      </div>
      {kana.twin && (
        <p className="text-center text-sm text-muted-foreground">
          Same sound as{' '}
          <span lang="ja" className="font-jp text-base text-foreground">
            {kana.twin}
          </span>
        </p>
      )}
      {kana.example && (
        <>
          <Separator />
          <div className="text-center">
            <Highlighted
              word={kana.example.kana}
              highlight={spanOf(kana.example.kana, kana.char)}
              className="block text-[34px] leading-[1.6]"
            />
            <p className="text-sm text-muted-foreground">“{kana.example.meaning}”</p>
          </div>
        </>
      )}
    </Card>
  )
}
