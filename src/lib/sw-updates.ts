const HOUR = 60 * 60 * 1000

/**
 * Browsers look for a new service worker only on a page load, so an open tab
 * or a resumed installed app would never hear about a deploy. Check every hour
 * and whenever the learner comes back to the tab. Returns a cleanup function.
 */
export function watchForUpdates(registration: { update(): Promise<unknown> }): () => void {
  const check = () => void registration.update().catch(() => {
    // Offline or server unreachable: try again next time.
  })
  const onVisible = () => {
    if (document.visibilityState === 'visible') check()
  }
  const timer = setInterval(check, HOUR)
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
