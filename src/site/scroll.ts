/** Windows too low for parts of their own height, as in layout.css: a phone held sideways, or a page at 200% zoom. */
const LOW = '(max-width: 899px) and (max-height: 479px), (min-width: 900px) and (max-height: 599px)'

/** Scrolls the page to the top of a part. It moves there at once for people who asked their device for less motion. */
export function scrollToPart(part: Element | null | undefined) {
  if (!part) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  scrollTo({ top: part.getBoundingClientRect().top + scrollY, behavior: calm ? 'auto' : 'smooth' })
}

/** To the top of a part at once, without moving there. */
export function jumpToPart(part: Element) {
  scrollTo({ top: part.getBoundingClientRect().top + scrollY, behavior: 'instant' })
}

/** To the top of the part that has this field. In a low window the field would be out of view there, so the page goes to the field itself. */
export function scrollToField(part: Element | null, field: Element | null) {
  if (!part || !field) return
  const box = field.getBoundingClientRect()
  if (box.bottom - part.getBoundingClientRect().top <= innerHeight - 64) return scrollToPart(part)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  scrollTo({ top: box.top + scrollY - (innerHeight - box.height) / 2, behavior: calm ? 'auto' : 'smooth' })
}

/** For a new question: in a low window the page may be scrolled past its start. In any other window the part fits, and nothing moves. */
export function scrollToStart(part: Element | null | undefined) {
  if (matchMedia(LOW).matches) scrollToPart(part)
}

/** Just far enough to show all of a message that came up below the window. When it's in view, nothing moves. */
export function scrollToMessage(message: Element | null | undefined) {
  if (!message) return
  const below = message.getBoundingClientRect().bottom + 12 - innerHeight
  if (below <= 0) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  scrollBy({ top: below, behavior: calm ? 'auto' : 'smooth' })
}
