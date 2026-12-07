/** Brian’s "Report a mistake" Google Form: no account needed, unlike GitHub (decided 2026-12-07). */
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeDBEysQRC6NNv2zkm7tCuAxR1vw4Id3r8ahH8FM5JgfQrBng/viewform'
/** The form’s "What looks wrong?" question. */
const WHAT_LOOKS_WRONG = 'entry.1059863939'

/** The form, with what the learner was studying at the start of "What looks wrong?", and its id for us to find it. */
export function reportUrl(text: string, itemId: string) {
  return `${FORM}?${new URLSearchParams({ usp: 'pp_url', [WHAT_LOOKS_WRONG]: `${text} (${itemId}): ` })}`
}
