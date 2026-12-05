const ISSUES = 'https://github.com/thetinywisdom/tinyjapanese/issues/new'

/** A new GitHub issue, filled in with which card it is about, so a mistake can be reported in a few taps. */
export function reportUrl(text: string, itemId: string) {
  const body = [`Card: ${itemId}`, '', "What's wrong:", '', 'What it should say, if you know:', ''].join('\n')
  return `${ISSUES}?${new URLSearchParams({ title: `Mistake on the card for ${text}`, body })}`
}
