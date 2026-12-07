import { VERBS, verbByWord } from '@/content/verbs'
import { byRule, conjugate, EXCEPTIONS, exceptionByKey, exceptionsOf, explain, formByKey, FORMS, formQuestion, lessonPractice, metForms, type FormKey } from './verbs'
import { seeded } from './random'

const ALL: FormKey[] = [
  'masu', 'masen', 'mashita', 'masendeshita', 'nai', 'te', 'ta', 'nakatta',
  'potential', 'volitional', 'tara', 'ba', 'imperative', 'passive', 'causative', 'causative-passive',
]
const table = (word: string) => ALL.map((f) => conjugate(verbByWord(word)!, f).written)

test('the forms are taught in a fixed order, polite first', () => {
  expect(FORMS.map((f) => f.key)).toEqual(ALL)
})

test('a ru-verb drops る', () => {
  expect(table('食べる')).toEqual([
    '食べます', '食べません', '食べました', '食べませんでした', '食べない', '食べて', '食べた', '食べなかった',
    '食べられる', '食べよう', '食べたら', '食べれば', '食べろ', '食べられる', '食べさせる', '食べさせられる',
  ])
})

test('a u-verb changes its last sound', () => {
  expect(table('書く')).toEqual([
    '書きます', '書きません', '書きました', '書きませんでした', '書かない', '書いて', '書いた', '書かなかった',
    '書ける', '書こう', '書いたら', '書けば', '書け', '書かれる', '書かせる', '書かされる',
  ])
  expect(conjugate(verbByWord('会う')!, 'nai').written).toBe('会わない')
  expect(conjugate(verbByWord('話す')!, 'causative-passive').written).toBe('話させられる')
})

test('the te-form follows the last sound, and 行く is the exception', () => {
  const te = (w: string) => conjugate(verbByWord(w)!, 'te').written
  expect(['会う', '待つ', '帰る', '飲む', '遊ぶ', '書く', '泳ぐ', '話す', '行く'].map(te)).toEqual([
    '会って', '待って', '帰って', '飲んで', '遊んで', '書いて', '泳いで', '話して', '行って',
  ])
})

test('する and 来る are irregular; 来る keeps its kanji with a new reading', () => {
  expect(table('する')).toEqual([
    'します', 'しません', 'しました', 'しませんでした', 'しない', 'して', 'した', 'しなかった',
    'できる', 'しよう', 'したら', 'すれば', 'しろ', 'される', 'させる', 'させられる',
  ])
  const kuru = ALL.map((f) => conjugate(verbByWord('来る')!, f).kana)
  expect(kuru).toEqual([
    'きます', 'きません', 'きました', 'きませんでした', 'こない', 'きて', 'きた', 'こなかった',
    'こられる', 'こよう', 'きたら', 'くれば', 'こい', 'こられる', 'こさせる', 'こさせられる',
  ])
  expect(conjugate(verbByWord('来る')!, 'nai').furigana).toEqual([['来', 'こ'], ['ない']])
})

test('every verb has its kanji read, and a short meaning', () => {
  expect(VERBS.length).toBeGreaterThanOrEqual(35)
  for (const v of VERBS) {
    expect(v.furigana.map(([t]) => t).join('')).toBe(v.word)
    expect(v.meaning).not.toContain(';')
  }
  expect(verbByWord('帰る')!.group).toBe('u')
  expect(verbByWord('食べる')!.group).toBe('ru')
})

test('a missed form explains the step for that verb', () => {
  expect(explain(verbByWord('書く')!, 'nai')).toBe('書く is a u-verb: く becomes か, then add ない.')
  expect(explain(verbByWord('食べる')!, 'nai')).toBe('食べる is a ru-verb: drop る, then add ない.')
  expect(explain(verbByWord('飲む')!, 'te')).toBe('飲む ends in む, so む becomes んで.')
  expect(explain(verbByWord('行く')!, 'te')).toBe('行く is the one exception: 行って, not 行いて.')
  expect(explain(verbByWord('来る')!, 'nai')).toBe('来る is irregular: 来ない, read こない.')
})

test('a form question asks for one form of one verb, and takes kana or kanji', () => {
  const q = formQuestion('te', verbByWord('書く')!)
  expect(q).toMatchObject({ type: 'verb-form', itemId: 'form:te', form: 'te' })
  expect(q.accepted).toEqual(expect.arrayContaining(['かいて', '書いて']))
  // A lesson’s questions cover each kind of verb.
  const qs = FORMS[0].practice(seeded(1))
  expect(new Set(qs.map((x) => x.verb.group))).toEqual(new Set(['ru', 'u', 'irregular']))
})

test("a u-verb’s causative-passive also takes the longer form", () => {
  expect(formQuestion('causative-passive', verbByWord('書く')!).accepted).toEqual(['かかされる', '書かされる', 'かかせられる', '書かせられる'])
})

test('a learned verb form comes back in review as one question on a verb', async () => {
  const { courseItem, reviewQuestions } = await import('./lesson')
  const course = (await import('@/content/course')).default
  const item = courseItem(course, 'form:te')
  expect(item).toMatchObject({ kind: 'form', id: 'form:te' })
  const qs = reviewQuestions(item!, { id: 'form:te', intervalDays: 1, due: 0, reviews: 0 } as never, course, seeded(2))
  expect(qs).toHaveLength(1)
  expect(qs[0]).toMatchObject({ type: 'verb-form', form: 'te' })
})

describe('exceptions', () => {
  test('ある and くれる make their own forms; byRule shows what the rule would make', () => {
    const aru = exceptionByKey('aru').verb
    const kureru = exceptionByKey('kureru').verb
    expect(conjugate(aru, 'nai').written).toBe('ない')
    expect(conjugate(aru, 'nakatta').written).toBe('なかった')
    expect(byRule(aru, 'nai').written).toBe('あらない')
    expect(conjugate(kureru, 'imperative').written).toBe('くれ')
    expect(byRule(kureru, 'imperative').written).toBe('くれろ')
    expect(byRule(verbByWord('行く')!, 'te').written).toBe('行いて')
    expect(explain(aru, 'nai')).toBe('ある is the one exception: ない, not あらない.')
    // Their other forms follow the rule.
    expect(conjugate(aru, 'masu').written).toBe('あります')
    expect(conjugate(kureru, 'te').written).toBe('くれて')
  })

  test('each is taught by the lesson of its first form, in teaching order', () => {
    expect(EXCEPTIONS.map((e) => e.key)).toEqual(['suru', 'kuru', 'aru', 'iku', 'kureru'])
    const order = FORMS.map((f) => f.key)
    for (const e of EXCEPTIONS) expect(e.lesson).toBe(e.forms.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b))[0])
    expect(exceptionsOf('masu').map((e) => e.key)).toEqual(['suru', 'kuru'])
  })

  test("a lesson’s practice asks each of its exceptions once, counted toward the exception", () => {
    for (let s = 0; s < 20; s++) {
      const qs = lessonPractice(formByKey('nai'), seeded(s))
      const aru = qs.filter((q) => q.verb.word === 'ある')
      expect(aru).toHaveLength(1)
      expect(aru[0].itemId).toBe('exception:aru')
      expect(aru[0].answer.kana).toBe('ない')
      const masu = lessonPractice(formByKey('masu'), seeded(s))
      expect(masu.filter((q) => q.itemId === 'exception:suru')).toHaveLength(1)
      expect(masu.filter((q) => q.itemId === 'exception:kuru')).toHaveLength(1)
      expect(masu.filter((q) => q.itemId === 'form:masu').length).toBeGreaterThanOrEqual(5)
    }
  })

  test('an exception is only asked in forms already learned', () => {
    const suru = exceptionByKey('suru')
    expect(metForms(suru, () => false)).toEqual(['masu'])
    expect(metForms(suru, (id) => id === 'form:masu' || id === 'form:te')).toEqual(['masu', 'te'])
  })
})
