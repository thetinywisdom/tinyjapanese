import { parseProgress } from './store'
import type { Progress } from './types'

const APP = 'tinyjapanese'
const VERSION = 1

export type ImportResult = { ok: true; progress: Progress } | { ok: false; reason: 'not-json' | 'wrong-app' | 'newer-version' | 'invalid' }

export function exportBackup(progress: Progress, now: number = Date.now()): string {
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: now, progress })
}

export function importBackup(text: string): ImportResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, reason: 'not-json' }
  }
  if (typeof data !== 'object' || data === null || (data as { app?: unknown }).app !== APP) return { ok: false, reason: 'wrong-app' }
  const { version, progress } = data as { version?: unknown; progress?: unknown }
  if (typeof version === 'number' && version > VERSION) return { ok: false, reason: 'newer-version' }
  const parsed = version === VERSION ? parseProgress(progress) : null
  // A backup that lost items while reading would quietly replace real progress with less.
  const rawCount = Object.keys((progress as { items?: object } | null)?.items ?? {}).length
  if (!parsed || Object.keys(parsed.items).length !== rawCount) return { ok: false, reason: 'invalid' }
  return { ok: true, progress: parsed }
}
