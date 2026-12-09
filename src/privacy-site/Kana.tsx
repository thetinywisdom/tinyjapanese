import { Fragment } from 'react'
import { laidOut, overhang } from './kana'
import './kana.css'

/**
 * Japanese with a reading over each kanji. Words are split with "|": a line only breaks between
 * words, so a word and its readings never come apart.
 *
 * The readings are drawn by CSS from data-r (see kana.css), so they aren't part of the page's
 * text: copying gives the sentence without readings, a translator reads whole sentences, and a
 * screen reader reads each word once.
 */
export function Kana({ children }: { children: string }) {
  const words = children.split('|')
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="whitespace-nowrap">
        {laidOut(w).map(([t, r], j, all) =>
          r ? (
            <ruby
              key={j}
              className="kr"
              style={{
                marginInlineStart: j > 0 && overhang([t, r]) ? `-${overhang([t, r])}em` : undefined,
                marginInlineEnd: j < all.length - 1 && overhang([t, r]) ? `-${overhang([t, r])}em` : undefined,
              }}
            >
              {t}
              <rt data-r={r} />
            </ruby>
          ) : (
            <Fragment key={j}>{t}</Fragment>
          ),
        )}
      </span>
      {i < words.length - 1 && <wbr />}
    </Fragment>
  ))
}
