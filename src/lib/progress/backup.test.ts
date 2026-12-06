import { exportBackup, importBackup } from './backup'
import { emptyProgress } from './store'
import type { Progress } from './types'

const progress: Progress = {
  ...emptyProgress(),
  items: { 'kanji:日': { id: 'kanji:日', learnedAt: 1, dueAt: 2, intervalDays: 1, streak: 1, lapses: 0, lastReviewedAt: null } },
  updatedAt: 3,
}

test('a backup restores the same progress', () => {
  const text = exportBackup(progress, 10)
  expect(JSON.parse(text)).toMatchObject({ app: 'tinyjapanese', version: 1, exportedAt: 10 })
  expect(importBackup(text)).toEqual({ ok: true, progress, exportedAt: 10 })
})

test('refuses a file that is not JSON', () => {
  expect(importBackup('{')).toEqual({ ok: false, reason: 'not-json' })
})

test("refuses another app's file", () => {
  expect(importBackup('{"app":"other"}')).toEqual({ ok: false, reason: 'wrong-app' })
})

test('refuses a backup from a newer version', () => {
  expect(importBackup(JSON.stringify({ app: 'tinyjapanese', version: 2, progress }))).toEqual({ ok: false, reason: 'newer-version' })
})

test('refuses a damaged backup', () => {
  const text = JSON.stringify({ app: 'tinyjapanese', version: 1, progress: { ...progress, items: 'broken' } })
  expect(importBackup(text)).toEqual({ ok: false, reason: 'invalid' })
})

test('refuses a backup with broken items rather than restoring part of it', () => {
  const items = { ...progress.items, 'kanji:月': { id: 'kanji:月', dueAt: 'soon' } }
  const text = JSON.stringify({ app: 'tinyjapanese', version: 1, progress: { ...progress, items } })
  expect(importBackup(text)).toEqual({ ok: false, reason: 'invalid' })
})

test('refuses a backup whose items are all broken', () => {
  const items = { 'kanji:日': { id: 'kanji:日' } }
  const text = JSON.stringify({ app: 'tinyjapanese', version: 1, progress: { ...progress, items } })
  expect(importBackup(text)).toEqual({ ok: false, reason: 'invalid' })
})
