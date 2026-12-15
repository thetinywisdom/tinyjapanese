import type { CSSProperties } from 'react'
import { Japanese } from './Japanese'
import type { Check } from './rules'
import { tileRow, type Look } from './levelRow'

/** The names these looks have in the design system. */
const PART: Record<Look, string> = { new: 'n', asked: 'ask', learning: 'l', passed: 'm' }

/** The row of levels. Only drawn: the step, the word and the result are also text. */
export function Stair({ check }: { check: Check | null }) {
  const { size, middle, tiles } = tileRow(check)
  return (
    <div className={`stair ${size}`} aria-hidden="true" style={{ '--c': middle } as CSSProperties}>
      {tiles.map(({ level, look, kanji, word, hidden }, n) => (
        <span className={hidden ? 'stone off' : 'stone'} key={level} style={{ '--n': n } as CSSProperties}>
          <span className={`pt ${word ? 'w ' : ''}${PART[look]}`} lang="ja">
            {word ? <Japanese parts={word} /> : kanji}
          </span>
          <b>{level}</b>
        </span>
      ))}
    </div>
  )
}
