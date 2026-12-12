/**
 * Our own visit counter on the website (the Worker side is site/src/count.ts). Each count is one
 * small request with an event and a label: no cookie, no id, nothing that follows a person.
 * Nothing at all is sent when the visitor turned counting off on this device, or when their
 * browser sends Global Privacy Control.
 */

/** Set to "1" on this device: nothing is counted. The app uses the same key. */
export const OFF_KEY = 'komichi-count-off'

/** The browser asks sites not to share or sell the visitor's data (Global Privacy Control). */
export function browserSaysNo(nav: Navigator = navigator): boolean {
  return (nav as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

/** The visitor chose "Don’t count my visits" on this device. */
export function turnedOff(): boolean {
  try {
    return localStorage.getItem(OFF_KEY) === '1'
  } catch {
    return false
  }
}

export function setTurnedOff(off: boolean): void {
  try {
    if (off) localStorage.setItem(OFF_KEY, '1')
    else localStorage.removeItem(OFF_KEY)
  } catch {
    // Storage is blocked: the choice can't be kept, and nothing else breaks.
  }
}

export const counting = () => !browserSaysNo() && !turnedOff()

const sent = new Set<string>()

/**
 * Sends one count, at most once per page load for the same event and label.
 * A build with no counter address (the app, local runs, previews) sends nothing.
 */
export function count(event: string, label = '', url: string | undefined = import.meta.env.VITE_COUNT_URL): void {
  if (!url || !counting()) return
  const key = event + ' ' + label
  if (sent.has(key)) return
  sent.add(key)
  const body = JSON.stringify(label ? { e: event, l: label } : { e: event })
  try {
    if (navigator.sendBeacon?.(url, body)) return
  } catch {
    // Falls through to fetch.
  }
  fetch(url, { method: 'POST', body, keepalive: true }).catch(() => {})
}

/** The referring site's name, only when it's another site: "news.ycombinator.com", never the full address. */
export function referringSite(referrer: string = document.referrer, here: string = location.hostname): string {
  try {
    const u = new URL(referrer)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return ''
    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    return host && host !== here.replace(/^www\./, '') && host.includes('.') ? host : ''
  } catch {
    return ''
  }
}

/** Counts this page's visit, and the site that sent the visitor here, if any. */
export function countVisit(page: 'home' | 'credits' | 'terms' | 'privacy'): void {
  count('view', page)
  const from = referringSite()
  if (from) count('from', from)
}
