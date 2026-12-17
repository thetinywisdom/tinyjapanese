import { Component, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { places, walk, type Place } from './enter'
import { getReady, hop } from './hop'
import { Japanese } from './Japanese'
import type { Check } from './rules'
import { tileRow, type Look } from './levelRow'

/** The names these looks have in the design system. */
const PART: Record<Look, string> = { new: 'n', asked: 'ask', learning: 'l', passed: 'm', gold: 'm' }

/** The stones walk to their new places. Only a class component can look at the page right before it changes. */
class Walk extends Component<{ row: RefObject<HTMLElement | null>; children: ReactNode }> {
  getSnapshotBeforeUpdate() {
    return places(this.props.row.current)
  }
  componentDidUpdate(_props: unknown, _state: unknown, before: Place[]) {
    walk(this.props.row.current, before)
  }
  render() {
    return this.props.children
  }
}

type Props = {
  check: Check | null
  gold?: number
  /** The level that turns gold now. */
  hopping?: number | null
  /** The next level's stone is already white. */
  ready?: boolean
}

/** The row of levels. Only drawn: the step, the word and the result are also text. */
export function Stair({ check, gold, hopping = null, ready = false }: Props) {
  const row = useRef<HTMLDivElement>(null)
  const goesOn = check?.step === 1
  const next = (check?.at ?? 0) + 1
  // Before the screen is drawn, so the gold never shows before the hop.
  useLayoutEffect(() => {
    if (hopping !== null) hop(row.current, hopping, goesOn)
  }, [hopping, goesOn])
  useLayoutEffect(() => {
    if (ready) getReady(row.current, next)
  }, [ready, next])
  const { size, middle, tiles } = tileRow(check, gold, ready)
  return (
    <Walk row={row}>
    <div ref={row} className={`stair ${size}`} aria-hidden="true" style={{ '--c': middle } as CSSProperties}>
      {tiles.map(({ level, look, kanji, word, hidden, tilted }, n) => (
        <span className={['stone', look === 'gold' && 'goldst', tilted && 'asked', hidden && 'off'].filter(Boolean).join(' ')} key={level} style={{ '--n': n } as CSSProperties}>
          <span className={`pt ${word ? 'w ' : ''}${PART[look]}`} lang="ja">
            {word ? <Japanese parts={word} /> : kanji}
          </span>
          <b>{level}</b>
        </span>
      ))}
    </div>
    </Walk>
  )
}
