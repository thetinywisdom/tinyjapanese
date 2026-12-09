import { candidateReadings } from '@/content/align'
import course from '@/content/course'
import { wordFurigana } from '@/content/furigana'
import { GRAMMAR_INDEX, GRAMMAR_LEVELS } from '@/content/grammar'
import kana from '@/content/kana-course'
import { COURSE_LEVELS, courseLevelOfWord } from '@/content/levels'
import { JLPT_LEVELS, type CourseKanji, type Furigana, type JlptLevel, type Kana } from '@/content/types'
import { grammarId } from '@/learn/grammar'
import { kanaId, kanjiId, wordId } from '@/learn/questions'
import { itemState } from '@/learn/schedule'
import { EXCEPTIONS, exceptionId, FORMS, formId, type VerbException, type VerbForm } from '@/learn/verbs'
import type { ItemProgress, Progress } from '@/lib/progress/types'

export type State = 'new' | 'learning' | 'known'
export type Area = 'kana' | JlptLevel | 'verbs' | 'grammar'

/** What the tile sheet tells about an item. */
export type About =
  | { kind: 'kana'; kana: Kana; twin: Tile | undefined }
  | { kind: 'kanji'; kanji: CourseKanji }
  | { kind: 'word'; reading: string; meaning: string; level: JlptLevel; chars: string[] }
  | { kind: 'form'; form: VerbForm }
  | { kind: 'exception'; exception: VerbException }
  | { kind: 'grammar'; id: string; level: JlptLevel; pattern: string }

export interface Tile {
  key: string
  text: string
  /** Read out with the text and its state: a word’s reading and meaning, a form’s name. */
  label?: string
  item: ItemProgress | undefined
  state: State
  about: About
  /** Readings over the kanji in a word or pattern. Single kanji tiles have none: their sheet lists the readings. */
  furigana?: Furigana
  /** Below where lessons start: never taught, and counted as known, as the lessons count it. */
  skipped?: true
}

export interface Section {
  /** Its page: /progress/<id> */
  id: string
  title: string
  area: Area
  /** Square tiles for one character, pills for anything longer. */
  shape: 'square' | 'pill'
  /** Which ⓘ goes beside the title. */
  help?: 'kanji' | 'words'
  tiles: Tile[]
}

export const AREAS: { value: Area; label: string }[] = [
  { value: 'kana', label: 'Kana' },
  ...COURSE_LEVELS.map((l) => ({ value: l, label: l })),
  { value: 'verbs', label: 'Verb forms' },
  { value: 'grammar', label: 'Grammar' },
]

export const STATES: { value: State; label: string }[] = [
  { value: 'learning', label: 'Learning' },
  { value: 'known', label: 'Mastered' },
  { value: 'new', label: 'Not started' },
]

const tile = (key: string, text: string, item: ItemProgress | undefined, about: About, label?: string, furigana?: Furigana, skipped = false): Tile => ({
  key,
  text,
  label,
  item,
  state: !item && skipped ? 'known' : itemState(item),
  about,
  ...(furigana && furigana.some(([, r]) => r) ? { furigana } : {}),
  ...(!item && skipped ? { skipped: true as const } : {}),
})

/**
 * What the start level skips, the same way the lessons skip it (nextLesson in src/learn/lesson.ts):
 * starting past kana skips the kana; starting at a later level skips the levels below it.
 */
function skips(p: Progress) {
  const start = p.settings.startLevel
  const from = start && start !== 'kana' ? JLPT_LEVELS.indexOf(start) : 0
  return { kana: start !== null && start !== 'kana', level: (l: JlptLevel) => JLPT_LEVELS.indexOf(l) < from }
}

const readings = new Map<string, string[]>()
/** The readings a course kanji can take in a word, for splitting a word’s reading over its kanji. */
function readingsOf(char: string): string[] {
  let r = readings.get(char)
  if (!r) {
    const k = course.kanji.find((x) => x.char === char)
    r = k ? candidateReadings(k) : []
    if (k) readings.set(char, r)
  }
  return r
}

/** A word with its reading over each kanji (今日 shares one reading). */
export const furiganaOf = (word: string, reading: string): Furigana => (reading ? wordFurigana(word, reading, readingsOf) : [[word]])

function kanaSection(script: 'hiragana' | 'katakana', p: Progress): Section {
  const own = kana.filter((k) => k.script === script)
  const other = kana.filter((k) => k.script !== script)
  return {
    id: script,
    title: script === 'hiragana' ? 'Hiragana' : 'Katakana',
    area: 'kana',
    shape: 'square',
    tiles: own.map((k, i) => {
      const t = other[i]
      const skip = skips(p).kana
      const twin = t && tile(t.char, t.char, p.items[kanaId(t.char)], { kind: 'kana', kana: t, twin: undefined }, undefined, undefined, skip)
      return tile(k.char, k.char, p.items[kanaId(k.char)], { kind: 'kana', kana: k, twin }, k.romaji, undefined, skip)
    }),
  }
}

/** Every word a level teaches: its own word lessons, then the words learned on its kanji’s cards. */
function wordTiles(level: JlptLevel, p: Progress): Tile[] {
  const skip = skips(p).level(level)
  const isKanji = (c: string) => course.kanji.some((k) => k.char === c)
  const own = course.words
    .filter((w) => courseLevelOfWord(w) === level)
    .map((w) =>
      tile(
        w.id,
        w.word,
        p.items[wordId(w.id)],
        { kind: 'word', reading: w.reading, meaning: w.meaning, level, chars: w.kanji },
        `${w.reading}, ${w.meaning}`,
        w.furigana ?? furiganaOf(w.word, w.reading),
        skip,
      ),
    )
  const levelKanji = new Set(course.kanji.filter((k) => k.level === level).map((k) => k.char))
  const onCards = Object.entries(course.covered)
    .filter(([, char]) => levelKanji.has(char))
    .map(([id, char]) => {
      const w = course.coveredWords[id]
      const text = w?.word ?? char
      return tile(
        id,
        text,
        p.items[kanjiId(char)],
        { kind: 'word', reading: w?.reading ?? '', meaning: w?.meaning ?? '', level, chars: [...text].filter(isKanji) },
        w && `${w.reading}, ${w.meaning}`,
        w && (w.furigana ?? furiganaOf(w.word, w.reading)),
        skip,
      )
    })
  return [...own, ...onCards]
}

/** Every section of the course in teaching order: kana, each level’s kanji and words, verb forms and their exceptions, grammar. */
export function sections(p: Progress): Section[] {
  const levels = COURSE_LEVELS.filter((l) => course.kanji.some((k) => k.level === l))
  return [
    kanaSection('hiragana', p),
    kanaSection('katakana', p),
    ...levels.flatMap((level): Section[] => [
      {
        id: `${level.toLowerCase()}-kanji`,
        title: `${level} kanji`,
        area: level,
        shape: 'square',
        help: 'kanji',
        tiles: course.kanji
          .filter((k) => k.level === level)
          .map((k) => tile(k.char, k.char, p.items[kanjiId(k.char)], { kind: 'kanji', kanji: k }, k.meaning, undefined, skips(p).level(level))),
      },
      { id: `${level.toLowerCase()}-words`, title: `${level} words`, area: level, shape: 'pill', help: 'words', tiles: wordTiles(level, p) },
    ]),
    {
      id: 'verbs',
      title: 'Verb forms',
      area: 'verbs',
      shape: 'pill',
      tiles: FORMS.map((f) => tile(f.key, `〜${f.ending}`, p.items[formId(f.key)], { kind: 'form', form: f }, f.name)),
    },
    {
      id: 'verb-exceptions',
      title: 'Verb exceptions',
      area: 'verbs',
      shape: 'pill',
      tiles: EXCEPTIONS.map((e) =>
        tile(e.key, e.verb.word, p.items[exceptionId(e.key)], { kind: 'exception', exception: e }, `${e.verb.reading}, ${e.verb.meaning}`, e.verb.furigana),
      ),
    },
    ...GRAMMAR_LEVELS.map(
      (level): Section => ({
        id: `${level.toLowerCase()}-grammar`,
        title: `${level} grammar`,
        area: 'grammar',
        shape: 'pill',
        tiles: GRAMMAR_INDEX.filter((g) => g.level === level).map((g) =>
          tile(g.id, g.pattern, p.items[grammarId(g.id)], { kind: 'grammar', id: g.id, level, pattern: g.pattern }, undefined, g.furigana),
        ),
      }),
    ),
  ]
}

/** Whether any tile of a section has furigana, so its pills need room over the text. */
export const hasFurigana = (s: Section) => s.tiles.some((t) => t.furigana)

/** What to show: no areas or no states means all of them. */
export interface Filter {
  areas: Area[]
  states: State[]
}

export const NO_FILTER: Filter = { areas: [], states: [] }

export const isFiltered = (f: Filter) => f.areas.length > 0 || f.states.length > 0
export const filterCount = (f: Filter) => f.areas.length + f.states.length

export const inArea = (s: Section, f: Filter) => !f.areas.length || f.areas.includes(s.area)
export const inStates = (t: Tile, f: Filter) => !f.states.length || f.states.includes(t.state)

/** The tiles a filter shows, section by section; a section with none is left out. */
export function shown(all: Section[], f: Filter): { section: Section; tiles: Tile[] }[] {
  return all
    .filter((s) => inArea(s, f))
    .map((section) => ({ section, tiles: section.tiles.filter((t) => inStates(t, f)) }))
    .filter((s) => s.tiles.length > 0)
}

export const countTiles = (all: Section[], f: Filter) => shown(all, f).reduce((n, s) => n + s.tiles.length, 0)

export function tally(tiles: Tile[]) {
  const c = { known: 0, learning: 0, new: 0 }
  for (const t of tiles) c[t.state]++
  return { ...c, learned: c.known + c.learning, total: tiles.length }
}

const AREA_PARAM = 'area'
const STATE_PARAM = 'progress'
const STATE_WORDS: Record<State, string> = { learning: 'learning', known: 'mastered', new: 'not-started' }

export function readFilter(params: URLSearchParams): Filter {
  const list = (k: string) => (params.get(k) ?? '').split(',').filter(Boolean)
  const areas = AREAS.map((a) => a.value).filter((a) => list(AREA_PARAM).includes(a.toLowerCase()))
  const states = STATES.map((s) => s.value).filter((s) => list(STATE_PARAM).includes(STATE_WORDS[s]))
  return { areas, states }
}

export function writeFilter(params: URLSearchParams, f: Filter): URLSearchParams {
  const next = new URLSearchParams(params)
  if (f.areas.length) next.set(AREA_PARAM, f.areas.map((a) => a.toLowerCase()).join(','))
  else next.delete(AREA_PARAM)
  if (f.states.length) next.set(STATE_PARAM, f.states.map((s) => STATE_WORDS[s]).join(','))
  else next.delete(STATE_PARAM)
  return next
}

const and = (xs: string[], word = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}`)

/** "All tiles", "N5", "Learning", or "N5, N4 and grammar: mastered or not started". */
export function describe(f: Filter): string {
  if (!isFiltered(f)) return 'All tiles'
  const areas = f.areas.map((a, i) => {
    const l = AREAS.find((x) => x.value === a)!.label
    return i === 0 ? l : l.toLowerCase().replace(/^n(\d)/, 'N$1')
  })
  const states = f.states.map((s, i) => {
    const l = STATES.find((x) => x.value === s)!.label
    return i === 0 && !areas.length ? l : l.toLowerCase()
  })
  if (!areas.length) return and(states, 'or')
  if (!states.length) return and(areas)
  return `${and(areas)}: ${and(states, 'or')}`
}

/** What the dock says: the one filter by name, or how many. */
export function dockLabel(f: Filter): string {
  const n = filterCount(f)
  if (n === 0) return 'All tiles'
  if (n > 1) return `${n} filters`
  return f.areas.length ? AREAS.find((a) => a.value === f.areas[0])!.label : STATES.find((s) => s.value === f.states[0])!.label
}

/** Kana by sound: a row each for a, ka, sa…, the vowels as columns, then the voiced ones, then the combined ones. */
export interface KanaGroup {
  title: string
  columns: number
  rows: { label: string; cells: (Tile | null)[] }[]
}

const VOWELS = ['a', 'i', 'u', 'e', 'o']
const VOICED = 'がざだばぱガザダバパ'

export function kanaGroups(tiles: Tile[]): KanaGroup[] {
  const basic: KanaGroup = { title: 'Basic', columns: 5, rows: [] }
  const voiced: KanaGroup = { title: 'Voiced', columns: 5, rows: [] }
  const combined: KanaGroup = { title: 'Combined', columns: 3, rows: [] }
  const rows = new Map<string, Tile[]>()
  for (const t of tiles) {
    if (t.about.kind !== 'kana') continue
    const k = t.about.kana
    // ん has a row of its own; combined kana go three to a row, one consonant each.
    const key = k.romaji === 'n' ? 'n' : k.char.length > 1 ? k.romaji.slice(0, -1) : k.row
    rows.set(key, [...(rows.get(key) ?? []), t])
  }
  for (const [, ts] of rows) {
    const first = ts[0].about.kind === 'kana' ? ts[0].about.kana : null
    if (!first) continue
    if (first.char.length > 1) {
      const cells = ['a', 'u', 'o'].map((v) => ts.find((t) => t.about.kind === 'kana' && t.about.kana.romaji.endsWith(v)) ?? null)
      combined.rows.push({ label: first.romaji, cells })
      continue
    }
    const group = VOICED.includes(first.row) ? voiced : basic
    if (first.romaji === 'n') {
      group.rows.push({ label: 'n', cells: [ts[0], null, null, null, null] })
      continue
    }
    const cells = VOWELS.map((v) => ts.find((t) => t.about.kind === 'kana' && t.about.kana.romaji.endsWith(v)) ?? null)
    // を is read o but sits at the end of the wa row; ぢ and づ read ji and zu.
    if (first.row === 'わ' || first.row === 'ワ') {
      cells.fill(null)
      cells[0] = ts[0]
      cells[4] = ts[1] ?? null
    }
    if (first.row === 'だ' || first.row === 'ダ') ts.forEach((t, i) => (cells[i] = t))
    group.rows.push({ label: first.romaji, cells })
  }
  return [basic, voiced, combined].filter((g) => g.rows.length)
}

/** Tiles in the order a section’s page shows them, for stepping through them in the tile sheet. */
export const pageOrder = (s: Section, tiles: Tile[] = s.tiles): Tile[] =>
  s.area === 'kana' ? kanaGroups(tiles).flatMap((g) => g.rows.flatMap((r) => r.cells.filter((c): c is Tile => c !== null))) : tiles
