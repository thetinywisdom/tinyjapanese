import type { ItemProgress } from '@/lib/progress/types'

/** Gaps between reviews, in days. A right answer climbs one step, a miss drops two. */
export const LADDER = [1, 3, 7, 16, 35, 75, 160] as const
export const DAY = 86_400_000
/** An item is ready once its predicted memory falls below this. */
const READY_BELOW = 0.9
const KNOWN_FROM_DAYS = 21

export function learnItem(id: string, now: number): ItemProgress {
  return { id, learnedAt: now, dueAt: now + LADDER[0] * DAY, intervalDays: LADDER[0], streak: 0, lapses: 0, lastReviewedAt: null }
}

/** Learns each of `ids` now. One already learned keeps its progress, so a lesson never resets it. */
export function learnAll(items: Record<string, ItemProgress>, ids: string[], now: number): Record<string, ItemProgress> {
  return { ...Object.fromEntries(ids.map((id) => [id, learnItem(id, now)])), ...items }
}

/** Predicted chance of remembering now: 90% exactly one gap after the last time it was seen, lower after. */
export function recall(item: ItemProgress, now: number): number {
  const elapsedDays = Math.max(0, now - (item.lastReviewedAt ?? item.learnedAt)) / DAY
  return 0.9 ** (elapsedDays / item.intervalDays)
}

export function isReady(item: ItemProgress, now: number): boolean {
  return recall(item, now) < READY_BELOW
}

export function reviewItem(item: ItemProgress, firstTryRight: boolean, now: number): ItemProgress {
  const streak = firstTryRight ? Math.min(item.streak + 1, LADDER.length - 1) : Math.max(item.streak - 2, 0)
  const intervalDays = LADDER[streak]
  return {
    ...item,
    streak,
    intervalDays,
    lapses: item.lapses + (firstTryRight ? 0 : 1),
    dueAt: now + intervalDays * DAY,
    lastReviewedAt: now,
    reviews: (item.reviews ?? 0) + 1,
  }
}

/** The ready items most at risk of being forgotten, at most `size` of them. A long break never makes this longer. */
export function pickRound(items: ItemProgress[], now: number, size = 10): ItemProgress[] {
  return items
    .filter((i) => isReady(i, now))
    .sort((a, b) => recall(a, now) - recall(b, now))
    .slice(0, size)
}

export function itemState(item: ItemProgress | undefined): 'new' | 'learning' | 'known' {
  if (!item) return 'new'
  return item.intervalDays >= KNOWN_FROM_DAYS ? 'known' : 'learning'
}

export const FILL_LEVELS = 5
/** How full an item's tile is, 0 to 5: a fifth more at each step while learning, full from well known on. */
export function fillLevel(item: ItemProgress | undefined): number {
  return item ? Math.min(item.streak + 1, FILL_LEVELS) : 0
}

/** Where an item passed in a placement test starts on the ladder: well known, back about every 75 days. */
export const PLACED_STREAK = 5
/** Placed items are spread over this many days, so they come back a few at a time instead of all at once. */
export const PLACED_SPREAD_DAYS = 60

/**
 * An item the learner showed they know in a placement test: counted as learned and mastered,
 * so it comes back in Review now and then, but rarely. `spread` (0 to 1) moves its first return
 * earlier, so a batch of placed items doesn't all come back on the same day.
 */
export function placeItem(id: string, now: number, spread = 0): ItemProgress {
  const intervalDays = LADDER[PLACED_STREAK]
  const seen = now - Math.round(spread * PLACED_SPREAD_DAYS) * DAY
  return { id, learnedAt: now, dueAt: seen + intervalDays * DAY, intervalDays, streak: PLACED_STREAK, lapses: 0, lastReviewedAt: seen }
}

/** Places each of `ids`, the first ones coming back soonest. One already learned keeps its progress. */
export function placeAll(items: Record<string, ItemProgress>, ids: string[], now: number): Record<string, ItemProgress> {
  const fresh = ids.filter((id) => !(id in items))
  const spread = (i: number) => (fresh.length > 1 ? 1 - i / (fresh.length - 1) : 0)
  return { ...items, ...Object.fromEntries(fresh.map((id, i) => [id, placeItem(id, now, spread(i))])) }
}
