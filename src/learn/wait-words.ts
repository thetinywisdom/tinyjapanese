import type { VerbForm } from './verbs'

/**
 * The words for a grammar pattern that waits for a verb form (Today's Grammar card, the Grammar page).
 * PLACEHOLDERS until the Writer sends the words: kept in one place so they swap in at once.
 */
const endings = (forms: VerbForm[]) => forms.map((f) => `〜${f.ending}`).join(' and ')

export const WAIT = {
  /** Under the pattern on Today. */
  line: (forms: VerbForm[]) => `[Placeholder: needs ${endings(forms)} first]`,
  /** The button to the verb forms lesson. */
  button: (forms: VerbForm[]) => `[Placeholder: learn ${endings(forms)}]`,
  /** The Grammar page's title when there is no lesson yet. */
  title: '[Placeholder: this pattern comes next]',
  /** The Grammar page's note under the title. */
  note: (forms: VerbForm[]) => `[Placeholder: it’s built on ${endings(forms)}. Learn that form first.]`,
}
