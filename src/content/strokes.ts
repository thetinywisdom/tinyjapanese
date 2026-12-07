/** KanjiVG draws every character in a 109 by 109 box. */
export const STROKE_VIEWBOX = 109

const SHARDS = 32
type Shard = Record<string, string[]>
const shards = import.meta.glob<Shard>('./data/strokes/[0-9][0-9].json', { import: 'default' })
const loaded = new Map<number, Promise<Shard>>()

function shard(n: number): Promise<Shard> {
  let p = loaded.get(n)
  if (!p) {
    const load = shards[`./data/strokes/${String(n).padStart(2, '0')}.json`]
    p = load ? load() : Promise.resolve({})
    // A failed load (say, offline before it was cached) is tried again next time.
    p.catch(() => loaded.delete(n))
    loaded.set(n, p)
  }
  return p
}

/** The strokes of one kanji or kana, as SVG path data in the order they are written; null when unknown. */
export async function getStrokes(char: string): Promise<string[] | null> {
  const code = char.codePointAt(0)
  if (code === undefined) return null
  return (await shard(code % SHARDS))[char] ?? null
}
