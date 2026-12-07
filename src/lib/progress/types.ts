import type { ColorTheme, ThemeChoice } from '@/lib/theme'

/** 'kana:あ' | 'kanji:日' | 'word:1381390' | 'form:te' | 'grammar:<slug>' */
export type ItemId = string

export interface ItemProgress {
  id: ItemId
  learnedAt: number
  dueAt: number
  intervalDays: number
  streak: number
  lapses: number
  lastReviewedAt: number | null
  /** How many reviews it has had, right or wrong; picks which reading a review asks. */
  reviews?: number
}

export type StartLevel = 'kana' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1'

/** A placement test’s result: the level it placed you at, or 'none' when it placed you at the start. */
export type PlacementArea = 'kana' | 'verbs' | 'grammar'

export interface Settings {
  /** Appearance: light, dark or match the device. (Stored as `theme` from before the colour themes.) */
  theme: ThemeChoice
  /** The colour theme. */
  color: ColorTheme
  startLevel: StartLevel | null
  /** The result of each placement test you have taken, by area. */
  placement: Partial<Record<PlacementArea, string>>
  /** Sounds are on unless this is false. */
  sound?: boolean
}

export interface Progress {
  version: 1
  items: Record<ItemId, ItemProgress>
  settings: Settings
  updatedAt: number
}

/**
 * 'corrupt': unreadable data was copied aside, so saving may replace it.
 * 'corrupt-unkept': no room for a copy; the original must never be saved over.
 * 'newer': saved by a newer version of the app; left as it is until the page reloads into that version.
 */
export type LoadStatus = 'ok' | 'empty' | 'corrupt' | 'corrupt-unkept' | 'newer' | 'unavailable'
