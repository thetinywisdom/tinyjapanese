import type { KanjiPart } from './types'

/**
 * KRADFILE lists some parts by a stand-in character, because the real part
 * has no code point of its own or looks different in position. Each maps to
 * the part a learner sees; null means the stand-in is dropped.
 * Copied from the earlier site’s src/data/kanji-radicals.ts.
 */
export const STAND_INS: Record<string, KanjiPart | null> = {
  化: { char: '亻', name: 'person' },
  个: { char: '人', name: 'person (roof)' },
  并: { char: '丷', name: 'eight (horns)' },
  刈: { char: '刂', name: 'sword' },
  乞: null,
  込: { char: '辶', name: 'movement' },
  尚: { char: '小', name: 'small (top)' },
  忙: { char: '忄', name: 'heart' },
  扎: { char: '扌', name: 'hand' },
  汁: { char: '氵', name: 'water' },
  犯: { char: '犭', name: 'animal' },
  艾: { char: '艹', name: 'grass' },
  邦: { char: '阝', name: 'village (right side)' },
  阡: { char: '阝', name: 'hill (left side)' },
  老: { char: '耂', name: 'old' },
  杰: { char: '灬', name: 'fire' },
  礼: { char: '礻', name: 'altar' },
  疔: { char: '疒', name: 'sickness' },
  禹: { char: '禸', name: 'track' },
  初: { char: '衤', name: 'clothing' },
  買: { char: '罒', name: 'net' },
  滴: { char: '啇', name: null },
}
