/**
 * Places the readings over their kanji, as the app does. Each browser leaves its own room for a reading, so parts.css
 * takes the readings out of the line, and this sets them in place. A reading can hang over the letters beside its
 * kanji, and never over another reading.
 * Run it after every change of text or size.
 */
export function fitReadings(root: HTMLElement) {
  const zoom = parseFloat(getComputedStyle(root).zoom) || 1
  const all = [...root.querySelectorAll<HTMLElement>('ruby')]
  for (const ruby of all) ruby.style.marginInline = ''
  const shown = all.flatMap((ruby) => {
    const reading = ruby.querySelector<HTMLElement>('rt span')
    return reading && ruby.offsetWidth ? [{ ruby, reading, size: parseFloat(getComputedStyle(ruby).fontSize) }] : []
  })

  // How far a reading goes past its kanji, on each side.
  const over = shown.map(({ ruby, reading }) => (reading.offsetWidth - ruby.offsetWidth) / 2)
  shown.forEach(({ ruby, size }, i) => {
    // In a piece to tap, a reading stays inside the first and the last letter, so the space at the edge is even.
    const piece = ruby.closest('.blk')
    const parts = piece ? [...ruby.parentElement!.childNodes] : []
    // In a sentence it can hang over one letter, and takes room for the rest.
    const room = (atEdge: boolean) => Math.max(0, atEdge ? over[i] : over[i] - size)
    widen(ruby, 'marginInlineStart', room(parts[0] === ruby))
    widen(ruby, 'marginInlineEnd', room(parts.at(-1) === ruby))
  })

  // Two readings that would meet each move back a little, so they stay two words.
  for (let i = 0; i + 1 < shown.length; i++) {
    const a = shown[i].reading.getBoundingClientRect()
    const b = shown[i + 1].reading.getBoundingClientRect()
    if (Math.abs(a.top - b.top) > 4 || a.right < b.left - 5 || a.left > b.right) continue
    const room = (a.right - b.left + 6) / 2 / zoom
    widen(shown[i].ruby, 'marginInlineEnd', room)
    widen(shown[i + 1].ruby, 'marginInlineStart', room)
  }

  // Up and down: the reading's baseline goes 0.86 of the kanji, a small gap and 0.11 of the reading above the kanji's.
  // Read all places first and move them after, so the browser measures once.
  const moves = shown.map(({ ruby, reading, size }) => {
    const small = parseFloat(getComputedStyle(reading).fontSize)
    const now = parseFloat(reading.style.translate.split(' ')[1]) || 0
    const distance = baseline(ruby) - baseline(reading)
    return distance / zoom + now - (0.86 * size + Math.max(2, 0.04 * size) + 0.11 * small)
  })
  shown.forEach(({ reading }, i) => {
    reading.style.translate = `0 ${moves[i]}px`
  })
}

/** With larger text a word can get wider than its tile. Then it's drawn smaller, so it never covers the next tile. */
export function fitTiles(root: HTMLElement) {
  for (const word of root.querySelectorAll<HTMLElement>('.stone .pt.w > span')) {
    const fits = (word.parentElement!.offsetWidth * 0.92) / (word.offsetWidth || 1)
    word.style.scale = fits < 1 ? `${fits}` : ''
  }
}

function widen(ruby: HTMLElement, side: 'marginInlineStart' | 'marginInlineEnd', by: number) {
  if (by > 0) ruby.style[side] = `${(parseFloat(ruby.style[side]) || 0) + by}px`
}

let pen: CanvasRenderingContext2D | null = null

/** How far down the page the letters stand. The box around a letter is its font's height, so the font's share above the baseline says where that is. */
function baseline(element: HTMLElement): number {
  pen ??= document.createElement('canvas').getContext('2d')!
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(element)
  pen.font = `${fontWeight} ${fontSize} ${fontFamily}`
  const { fontBoundingBoxAscent: above, fontBoundingBoxDescent: below } = pen.measureText('あ')
  const range = document.createRange()
  range.selectNodeContents(element.firstChild!)
  const box = range.getBoundingClientRect()
  return box.top + (box.height * above) / (above + below)
}
