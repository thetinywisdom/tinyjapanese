import { VERBS, verbByWord, verbFurigana, type Verb, type VerbGroup } from '@/content/verbs'
import type { Furigana } from '@/content/types'
import { shuffle, type Rng } from './random'

export type FormKey =
  | 'masu'
  | 'masen'
  | 'mashita'
  | 'masendeshita'
  | 'nai'
  | 'te'
  | 'ta'
  | 'nakatta'
  | 'potential'
  | 'volitional'
  | 'tara'
  | 'ba'
  | 'imperative'
  | 'passive'
  | 'causative'
  | 'causative-passive'

/** How a u-verb’s last sound changes before the ending: to another row of the kana table, or the te/ta sound change. */
type Change = 'i' | 'a' | 'e' | 'o' | 'te' | 'ta'

interface Rule {
  /** Added after dropping る. */
  ru: string
  u: { change: Change; add: string }
  suru: string
  /** As kana; the first kana is read over 来. */
  kuru: string
}

const RULES: Record<FormKey, Rule> = {
  masu: { ru: 'ます', u: { change: 'i', add: 'ます' }, suru: 'します', kuru: 'きます' },
  masen: { ru: 'ません', u: { change: 'i', add: 'ません' }, suru: 'しません', kuru: 'きません' },
  mashita: { ru: 'ました', u: { change: 'i', add: 'ました' }, suru: 'しました', kuru: 'きました' },
  masendeshita: { ru: 'ませんでした', u: { change: 'i', add: 'ませんでした' }, suru: 'しませんでした', kuru: 'きませんでした' },
  nai: { ru: 'ない', u: { change: 'a', add: 'ない' }, suru: 'しない', kuru: 'こない' },
  te: { ru: 'て', u: { change: 'te', add: '' }, suru: 'して', kuru: 'きて' },
  ta: { ru: 'た', u: { change: 'ta', add: '' }, suru: 'した', kuru: 'きた' },
  nakatta: { ru: 'なかった', u: { change: 'a', add: 'なかった' }, suru: 'しなかった', kuru: 'こなかった' },
  potential: { ru: 'られる', u: { change: 'e', add: 'る' }, suru: 'できる', kuru: 'こられる' },
  volitional: { ru: 'よう', u: { change: 'o', add: 'う' }, suru: 'しよう', kuru: 'こよう' },
  tara: { ru: 'たら', u: { change: 'ta', add: 'ら' }, suru: 'したら', kuru: 'きたら' },
  ba: { ru: 'れば', u: { change: 'e', add: 'ば' }, suru: 'すれば', kuru: 'くれば' },
  imperative: { ru: 'ろ', u: { change: 'e', add: '' }, suru: 'しろ', kuru: 'こい' },
  passive: { ru: 'られる', u: { change: 'a', add: 'れる' }, suru: 'される', kuru: 'こられる' },
  causative: { ru: 'させる', u: { change: 'a', add: 'せる' }, suru: 'させる', kuru: 'こさせる' },
  'causative-passive': { ru: 'させられる', u: { change: 'a', add: 'される' }, suru: 'させられる', kuru: 'こさせられる' },
}

const ROWS: Record<'i' | 'a' | 'e' | 'o', Record<string, string>> = {
  i: { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' },
  a: { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' },
  e: { う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ' },
  o: { う: 'お', く: 'こ', ぐ: 'ご', す: 'そ', つ: 'と', ぬ: 'の', ぶ: 'ぼ', む: 'も', る: 'ろ' },
}
/** The te-form sound change, by last sound. The past (ta) is the same with た and だ. */
const TE: Record<string, string> = {
  う: 'って',
  つ: 'って',
  る: 'って',
  む: 'んで',
  ぶ: 'んで',
  ぬ: 'んで',
  く: 'いて',
  ぐ: 'いで',
  す: 'して',
}
const toTa = (te: string) => te.replace(/て$/, 'た').replace(/で$/, 'だ')
const ROW_NAME = { i: 'い', a: 'あ', e: 'え', o: 'お' } as const

const isIku = (v: Verb) => v.word === '行く'

/** Forms a verb makes its own way, apart from する and 来る: ある's negatives, くれる's command. */
const OWN_FORMS: Record<string, Partial<Record<FormKey, string>>> = {
  ある: { nai: 'ない', nakatta: 'なかった' },
  くれる: { imperative: 'くれ' },
}
const last = (v: Verb) => v.reading.slice(-1)

/** The changed sound for a u-verb: き for く in the い row, いて for く in the te-form. */
function changed(v: Verb, change: Change): string {
  if (change === 'te' || change === 'ta') {
    const te = isIku(v) ? 'って' : TE[last(v)]
    return change === 'te' ? te : toTa(te)
  }
  return ROWS[change][last(v)]
}

export interface Conjugated {
  kana: string
  written: string
  furigana: Furigana
}

/** One form of a verb, as kana, as written with its kanji, and with readings over the kanji. */
export function conjugate(v: Verb, form: FormKey): Conjugated {
  const r = RULES[form]
  if (v.word === '来る') {
    return { kana: r.kuru, written: '来' + r.kuru.slice(1), furigana: [['来', r.kuru[0]], [r.kuru.slice(1)]] }
  }
  const own = OWN_FORMS[v.word]?.[form]
  if (own) return spell(v, own)
  let kana: string
  if (v.word === 'する') kana = r.suru
  else if (v.group === 'ru') kana = v.reading.slice(0, -1) + r.ru
  else {
    const add = form === 'causative-passive' && last(v) === 'す' ? 'せられる' : r.u.add
    kana = v.reading.slice(0, -1) + changed(v, r.u.change) + add
  }
  return spell(v, kana)
}

/** A form given as kana, written with the verb’s kanji: the kanji keep their reading, only the ending changes. */
function spell(v: Verb, kana: string): Conjugated {
  const [head, tail] = v.furigana
  if (!tail) return { kana, written: kana, furigana: [[kana]] }
  const rest = kana.slice(head[1]!.length)
  return { kana, written: head[0] + rest, furigana: [[head[0], head[1]], [rest]] }
}

/** What the rule for its kind would make: くれろ for くれる's command, 行いて for 行く's te-form. */
export function byRule(v: Verb, form: FormKey): Conjugated {
  const r = RULES[form]
  if (v.group === 'ru') return spell(v, v.reading.slice(0, -1) + r.ru)
  if (v.group === 'u') {
    const { change, add } = r.u
    const te = TE[last(v)]
    const sound = change === 'te' ? te : change === 'ta' ? toTa(te) : ROWS[change][last(v)]
    return spell(v, v.reading.slice(0, -1) + sound + add)
  }
  return conjugate(v, form)
}

/** A sentence that shows the one step that makes this form of this verb. */
export function explain(v: Verb, form: FormKey): string {
  const r = RULES[form]
  const c = conjugate(v, form)
  const own = OWN_FORMS[v.word]?.[form]
  if (own) return `${v.word} is the one exception: ${own}, not ${byRule(v, form).written}.`
  if (v.group === 'irregular') return `${v.word} is irregular: ${c.written}${c.written !== c.kana ? `, read ${c.kana}` : ''}.`
  if (v.group === 'ru') return `${v.word} is a ru-verb: drop る, then add ${r.ru}.`
  const { change } = r.u
  const add = form === 'causative-passive' && last(v) === 'す' ? 'せられる' : r.u.add
  const then = add ? `, then add ${add}` : ''
  if (change === 'te' || change === 'ta') {
    if (isIku(v)) return `行く is the one exception: ${c.written}, not ${c.written.replace('行っ', '行い')}.`
    return `${v.word} ends in ${last(v)}, so ${last(v)} becomes ${changed(v, change)}${then}.`
  }
  return `${v.word} is a u-verb: ${last(v)} becomes ${changed(v, change)}${then}.`
}

export interface VerbFormQuestion {
  type: 'verb-form'
  itemId: string
  form: FormKey
  formName: string
  verb: Verb
  answer: Conjugated
  /** As kana and as written; for a u-verb’s causative-passive also the longer せられる form. */
  accepted: string[]
}

/** How a learner sees a verb’s kind: ru-verb, u-verb, irregular. */
export const groupName = (g: VerbGroup) => (g === 'irregular' ? 'irregular' : `${g}-verb`)

export const formId = (form: FormKey) => `form:${form}`

export function formQuestion(form: FormKey, verb: Verb): VerbFormQuestion {
  const answer = conjugate(verb, form)
  const accepted = [answer.kana, answer.written]
  if (form === 'causative-passive' && verb.group === 'u' && last(verb) !== 'す') {
    const long = spell(verb, verb.reading.slice(0, -1) + changed(verb, 'a') + 'せられる')
    accepted.push(long.kana, long.written)
  }
  return { type: 'verb-form', itemId: formId(form), form, formName: formByKey(form).name, verb, answer, accepted }
}

export interface VerbForm {
  key: FormKey
  /** "te-form" */
  name: string
  /** The ending, for its tile: て */
  ending: string
  /** What it says, shown with 食べる: "please eat; eat and…" */
  use: string
  /** Six questions for a lesson: two ru-verbs, three u-verbs, one irregular, from `verbs` (the N5 ones by default). */
  practice: (rng: Rng, verbs?: Verb[]) => VerbFormQuestion[]
}

const pick = <T>(xs: T[], n: number, rng: Rng) => shuffle(xs, rng).slice(0, n)
const ofGroup = (verbs: Verb[], g: VerbGroup) => verbs.filter((v) => v.group === g)

function practice(form: FormKey) {
  return (rng: Rng, verbs: Verb[] = VERBS) =>
    shuffle(
      [...pick(ofGroup(verbs, 'ru'), 2, rng), ...pick(ofGroup(verbs, 'u'), 3, rng), ...pick(ofGroup(verbs, 'irregular'), 1, rng)].map((v) =>
        formQuestion(form, v),
      ),
      rng,
    )
}

const form = (key: FormKey, name: string, ending: string, use: string): VerbForm => ({ key, name, ending, use, practice: practice(key) })

/** In teaching order: polite forms first, then the plain ones, then the rest. */
export const FORMS: VerbForm[] = [
  form('masu', 'polite form', 'ます', 'I eat, I will eat (polite)'),
  form('masen', 'polite negative', 'ません', "I don’t eat (polite)"),
  form('mashita', 'polite past', 'ました', 'I ate (polite)'),
  form('masendeshita', 'polite past negative', 'ませんでした', "I didn’t eat (polite)"),
  form('nai', 'plain negative', 'ない', "don’t eat (casual)"),
  form('te', 'te-form', 'て', 'eat and…; with ください, please eat'),
  form('ta', 'plain past', 'た', 'ate (casual)'),
  form('nakatta', 'plain past negative', 'なかった', "didn’t eat (casual)"),
  form('potential', 'potential form', 'られる', 'can eat'),
  form('volitional', 'volitional form', 'よう', "let’s eat (casual)"),
  form('tara', 'tara form', 'たら', 'if I eat, when I eat'),
  form('ba', 'ba form', 'ば', 'if I eat'),
  form('imperative', 'command form', 'ろ', 'eat! (blunt)'),
  form('passive', 'passive form', 'れる', 'be eaten'),
  form('causative', 'causative form', 'せる', 'make or let someone eat'),
  form('causative-passive', 'causative-passive form', 'させられる', 'be made to eat'),
]

/** The first form not learned yet, in teaching order. */
export const nextForm = (p: { items: Record<string, unknown> }) => FORMS.find((f) => !(formId(f.key) in p.items))
export const formsLearned = (p: { items: Record<string, unknown> }) => FORMS.filter((f) => formId(f.key) in p.items).length

export function formByKey(key: FormKey): VerbForm {
  return FORMS.find((f) => f.key === key)!
}

/** How each kind of verb makes a form, for its teach cards. */
export function formRule(key: FormKey, group: VerbGroup): string {
  const r = RULES[key]
  if (group === 'ru') return `Drop る, then add ${r.ru}.`
  if (group === 'irregular') return 'する and 来る change in their own way.'
  const { change, add } = r.u
  const then = add ? `, then add ${add}` : ''
  if (change === 'te' || change === 'ta') return `The last sound decides the ending${then}.`
  const extra = change === 'a' ? ' う becomes わ.' : ''
  const sendings = key === 'causative-passive' ? ' Verbs ending in す add せられる.' : ''
  return `Change the last sound to the ${ROW_NAME[change]} row${then}.${extra}${sendings}`
}

/** The te-form (or past) endings by last sound, for the u-verb card. */
export function soundChanges(key: 'te' | 'ta' | 'tara'): { sounds: string; ending: string; examples: Verb[] }[] {
  const end = (te: string) => (key === 'te' ? te : key === 'ta' ? toTa(te) : toTa(te) + 'ら')
  const v = (w: string) => VERBS.find((x) => x.word === w)!
  return [
    { sounds: 'う つ る', ending: end('って'), examples: [v('会う'), v('待つ'), v('帰る')] },
    { sounds: 'む ぶ ぬ', ending: end('んで'), examples: [v('飲む'), v('遊ぶ')] },
    { sounds: 'く', ending: end('いて'), examples: [v('書く')] },
    { sounds: 'ぐ', ending: end('いで'), examples: [v('泳ぐ')] },
    { sounds: 'す', ending: end('して'), examples: [v('話す')] },
  ]
}

export type ExceptionKey = 'suru' | 'kuru' | 'iku' | 'aru' | 'kureru'

/** A verb that doesn’t follow its kind’s rule, learned and reviewed as an item of its own. */
export interface VerbException {
  key: ExceptionKey
  verb: Verb
  /** The forms it makes its own way, in teaching order. */
  forms: FormKey[]
  /** The lesson that teaches it: the first of its forms. */
  lesson: FormKey
}

const ALL_FORMS = FORMS.map((f) => f.key)
const own = (word: string, reading: string, meaning: string, group: VerbGroup): Verb => ({
  id: word,
  word,
  reading,
  meaning,
  group,
  level: 'N5',
  furigana: verbFurigana(word, reading),
})

/** In the order lessons meet them: する and 来る from the first lesson, ある with the plain negative, 行く with the te-form, くれる with the command. */
export const EXCEPTIONS: VerbException[] = [
  { key: 'suru', verb: verbByWord('する')!, forms: ALL_FORMS, lesson: 'masu' },
  { key: 'kuru', verb: verbByWord('来る')!, forms: ALL_FORMS, lesson: 'masu' },
  // Not in the practice verbs: their other forms are rare or odd (あれる, くれさせる).
  { key: 'aru', verb: own('ある', 'ある', 'to be, to have (things)', 'u'), forms: ['nai', 'nakatta'], lesson: 'nai' },
  { key: 'iku', verb: verbByWord('行く')!, forms: ['te', 'ta', 'tara'], lesson: 'te' },
  { key: 'kureru', verb: own('くれる', 'くれる', 'to give (to me)', 'ru'), forms: ['imperative'], lesson: 'imperative' },
]

export const exceptionId = (key: ExceptionKey) => `exception:${key}`
export const exceptionByKey = (key: ExceptionKey) => EXCEPTIONS.find((e) => e.key === key)!

/** The exceptions a form’s lesson teaches. */
export const exceptionsOf = (form: FormKey) => EXCEPTIONS.filter((e) => e.lesson === form)

/** Ask an exception’s form; the answer counts toward the exception, not the form. */
export function exceptionQuestion(e: VerbException, form: FormKey): VerbFormQuestion {
  return { ...formQuestion(form, e.verb), itemId: exceptionId(e.key) }
}

/** The forms of an exception a learner has met: those whose lesson is learned, or its own lesson’s form. */
export function metForms(e: VerbException, learned: (id: string) => boolean): FormKey[] {
  const met = e.forms.filter((f) => learned(formId(f)))
  return met.length ? met : [e.lesson]
}

/** A lesson’s practice with its exceptions in it: each once, unless the practice already asks that verb. */
export function lessonPractice(form: VerbForm, rng: Rng, verbs?: Verb[]): VerbFormQuestion[] {
  const qs = form.practice(rng, verbs)
  const extra = exceptionsOf(form.key).map((e) => {
    const i = qs.findIndex((q) => q.verb.word === e.verb.word)
    if (i >= 0) {
      qs[i] = exceptionQuestion(e, form.key)
      return null
    }
    return exceptionQuestion(e, form.key)
  })
  return shuffle([...qs, ...extra.filter((q): q is VerbFormQuestion => q !== null)], rng)
}
