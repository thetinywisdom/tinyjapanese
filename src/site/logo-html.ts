import { KANA, WORDMARK } from '../components/logo-paths.ts'

/** The logo as HTML, for the static pages and the app: 3 stones going up, then the name. `size` is one stone's side. */
export function logo(size: number): string {
  const gap = Math.round(size * 0.22)
  const rise = gap * 2
  const height = Math.round(size * 1.1)
  const stones = KANA.map(
    (kana, i) =>
      `<span class="kstone k${i}" style="left:${i * (size + gap)}px;top:${(2 - i) * rise}px;width:${size}px;height:${size}px"><svg viewBox="${kana.viewBox}" fill="currentColor"><path d="${kana.d}"/></svg></span>`,
  ).join('')
  return (
    `<span class="klogo" style="gap:${Math.round(size * 0.57)}px;--edge:${size * 0.125}px" role="img" aria-label="Komichi">` +
    `<span class="kstones" style="width:${size * 3 + gap * 2}px;height:${size + rise * 2}px">${stones}</span>` +
    `<svg viewBox="${WORDMARK.viewBox}" style="height:${height}px;width:${Math.round((height * WORDMARK.width) / WORDMARK.height)}px" fill="currentColor"><path d="${WORDMARK.d}"/></svg></span>`
  )
}
