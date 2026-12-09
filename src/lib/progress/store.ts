import { COLOR_THEMES } from '@/lib/theme'
import type { ItemProgress, LoadStatus, Progress, Settings } from './types'

export const STORAGE_KEY = 'tj.progress'

const THEMES = ['dark', 'light', 'system']
const START_LEVELS = ['kana', 'N5', 'N4', 'N3', 'N2', 'N1']

export function emptyProgress(): Progress {
  return { version: 1, items: {}, settings: { theme: 'light', color: 'ai', startLevel: null, placement: {} }, updatedAt: 0 }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function parseItem(id: string, raw: unknown): ItemProgress | null {
  if (!isRecord(raw) || raw.id !== id) return null
  const { learnedAt, dueAt, intervalDays, streak, lapses, lastReviewedAt } = raw
  if (![learnedAt, dueAt, intervalDays, streak, lapses].every(isNumber)) return null
  if (lastReviewedAt !== null && !isNumber(lastReviewedAt)) return null
  const item = { id, learnedAt, dueAt, intervalDays, streak, lapses, lastReviewedAt } as ItemProgress
  if (isNumber(raw.reviews)) item.reviews = raw.reviews
  return item
}

const PLACEMENT_AREAS = ['kana', 'verbs', 'grammar'] as const

function parsePlacement(raw: unknown): Settings['placement'] {
  if (!isRecord(raw)) return {}
  const out: Settings['placement'] = {}
  for (const area of PLACEMENT_AREAS) {
    const v = raw[area]
    if (typeof v === 'string' && v.length > 0 && v.length <= 24) out[area] = v
  }
  return out
}

function parseSettings(raw: unknown): Settings {
  const s = isRecord(raw) ? raw : {}
  return {
    theme: THEMES.includes(s.theme as string) ? (s.theme as Settings['theme']) : 'light',
    color: COLOR_THEMES.includes(s.color as Settings['color']) ? (s.color as Settings['color']) : 'ai',
    startLevel: START_LEVELS.includes(s.startLevel as string) ? (s.startLevel as Settings['startLevel']) : null,
    placement: parsePlacement(s.placement),
    ...(s.sound === false ? { sound: false } : {}),
  }
}

/**
 * Reads stored progress. Returns null for a wrong shape or another version;
 * individual broken items are dropped so one bad entry never costs the rest.
 */
export function parseProgress(raw: unknown): Progress | null {
  if (!isRecord(raw) || raw.version !== 1 || !isRecord(raw.items)) return null
  const items: Progress['items'] = {}
  for (const [id, value] of Object.entries(raw.items)) {
    const item = parseItem(id, value)
    if (item) items[id] = item
  }
  return { version: 1, items, settings: parseSettings(raw.settings), updatedAt: isNumber(raw.updatedAt) ? raw.updatedAt : 0 }
}

function defaultStorage(): Storage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

export function loadProgress(storage: Storage | undefined = defaultStorage()): { progress: Progress; status: LoadStatus } {
  let text: string | null
  try {
    if (!storage) throw new Error('no storage')
    text = storage.getItem(STORAGE_KEY)
  } catch {
    return { progress: emptyProgress(), status: 'unavailable' }
  }
  if (text === null) return { progress: emptyProgress(), status: 'empty' }

  // A newer version’s data is fine, just not ours to read: leave it exactly as it is.
  if (storedVersion(text) > 1) return { progress: emptyProgress(), status: 'newer' }

  let parsed: Progress | null = null
  try {
    parsed = parseProgress(JSON.parse(text))
  } catch {
    parsed = null
  }
  if (parsed) return { progress: parsed, status: 'ok' }

  // Never wipe what we can’t read: keep the raw text under a backup key.
  return { progress: emptyProgress(), status: keepCopy(storage, text) ? 'corrupt' : 'corrupt-unkept' }
}

const CORRUPT_PREFIX = `${STORAGE_KEY}.corrupt-`

/** Copies unreadable text aside once; true when a copy exists afterwards. */
function keepCopy(storage: Storage, text: string): boolean {
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (key?.startsWith(CORRUPT_PREFIX) && storage.getItem(key) === text) return true
    }
    storage.setItem(`${CORRUPT_PREFIX}${Date.now()}`, text)
    return true
  } catch {
    return false
  }
}

/** The version of the stored document, or 0 when there is none or it can’t be read. */
function storedVersion(text: string | null): number {
  if (text === null) return 0
  try {
    const v = (JSON.parse(text) as { version?: unknown } | null)?.version
    return typeof v === 'number' ? v : 0
  } catch {
    return 0
  }
}

/** Saves progress; refuses (false) to overwrite data written by a newer version of the app. */
export function saveProgress(progress: Progress, storage: Storage | undefined = defaultStorage()): boolean {
  try {
    if (!storage) return false
    if (storedVersion(storage.getItem(STORAGE_KEY)) > progress.version) return false
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}
