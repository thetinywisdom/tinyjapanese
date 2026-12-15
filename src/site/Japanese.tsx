import type { Part, ReasonPart } from './furigana'

/** Japanese with its readings on top. `hideReadings` keeps their room, so nothing moves when they show. */
export function Japanese({ parts, hideReadings = false }: { parts: Part[]; hideReadings?: boolean }) {
  return (
    <span lang="ja">
      {parts.map((part, i) =>
        part.reading ? (
          <ruby key={i}>
            {part.text}
            <rt style={hideReadings ? { visibility: 'hidden' } : undefined}>
              <span>{part.reading}</span>
            </rt>
          </ruby>
        ) : (
          part.text
        ),
      )}
    </span>
  )
}

/** A reason in English. Each run of Japanese in it stays on one line, and so does "is しゃ". */
export function Reason({ parts }: { parts: ReasonPart[] }) {
  return (
    <p className="why">
      {parts.map((part, i) =>
        part.japanese ? (
          <span className="nb" key={i}>
            <Japanese parts={part.japanese} />
          </span>
        ) : (
          part.english?.replace(/ is $/, ' is\u00a0')
        ),
      )}
    </p>
  )
}
