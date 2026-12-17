/** Room between the sign-up and the keyboard, or the top of the screen. */
const ROOM = 12
/** A visible area this much lower than the window means the keyboard is up. */
const KEYBOARD = 100
/** After the field loses the focus without a keyboard: long enough for the tap that took it away to land. */
const AFTER_TAP = 400

/**
 * When the keyboard opens over the sign-up on a phone, the line above the field, the field and its button stay in view
 * above it. The page snaps to its parts (layout.css), and that pulled iOS's own lift to the field back, or on to the
 * next part. So snapping is off from the moment the field has the focus, before iOS moves the page. While the keyboard
 * is up the page has room under its last form, and if the field is still under the keyboard, the page moves it up.
 * Snapping comes back once the keyboard has gone, not as soon as the field loses the focus: snapping back then could move
 * the page under the tap that closed it. Returns what puts it all back at once.
 */
export function keepAboveKeyboard(field: HTMLInputElement, form: HTMLElement): () => void {
  const page = document.documentElement.style
  const body = document.body.style
  const view = window.visualViewport
  let later = 0
  page.scrollSnapType = 'none'
  const up = () => !!view && view.height < innerHeight - KEYBOARD
  const done = () => {
    clearTimeout(later)
    view?.removeEventListener('resize', fit)
    field.removeEventListener('blur', left)
    page.scrollSnapType = ''
    body.paddingBottom = ''
  }
  function left() {
    if (!up()) later = window.setTimeout(done, AFTER_TAP)
  }
  function fit() {
    if (!up()) {
      body.paddingBottom = ''
      if (document.activeElement !== field) done()
      return
    }
    if (document.activeElement !== field) return
    body.paddingBottom = `${innerHeight - view!.height}px`
    const line = form.parentElement?.querySelector('.mails') ?? form
    const top = line.getBoundingClientRect().top - view!.offsetTop
    const under = view!.offsetTop + view!.height - form.getBoundingClientRect().bottom
    // The field and its button first, then the line above them if there's room.
    const by = under < ROOM ? ROOM - under : top < ROOM ? top - ROOM : 0
    if (Math.abs(by) >= 1) scrollBy({ top: by, behavior: 'instant' })
  }
  view?.addEventListener('resize', fit)
  field.addEventListener('blur', left)
  return done
}
