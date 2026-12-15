/** Scrolls the page to the top of a part. It moves there at once for people who asked their device for less motion. */
export function scrollToPart(part: Element | null | undefined) {
  if (!part) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  scrollTo({ top: part.getBoundingClientRect().top + scrollY, behavior: calm ? 'auto' : 'smooth' })
}

/** To the top of the part that has this field. In a low window the field would be out of view there, so the page goes to the field itself. */
export function scrollToField(part: Element | null, field: Element | null) {
  if (!part || !field) return
  const box = field.getBoundingClientRect()
  if (box.bottom - part.getBoundingClientRect().top <= innerHeight - 64) return scrollToPart(part)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  scrollTo({ top: box.top + scrollY - (innerHeight - box.height) / 2, behavior: calm ? 'auto' : 'smooth' })
}
