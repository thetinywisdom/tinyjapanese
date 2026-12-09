/**
 * scripts/grammar/form-needs.json: the verb forms a learner needs before a grammar pattern is offered
 * (pattern id → form keys, every one needed). Hand-checked for N5 and N4; a missing id needs no form.
 */
import needsJson from '../../scripts/grammar/form-needs.json'
import grammarJson from '@/content/data/grammar.json'
import { FORMS } from './verbs'

const needs = needsJson as Record<string, string[]>
const grammar = grammarJson as unknown as { id: string; level: string; blank: { answer: string } }[]

test('every pattern and every form in the list exists', () => {
  const ids = new Set(grammar.map((g) => g.id))
  const keys = new Set(FORMS.map((f) => f.key as string))
  for (const [id, forms] of Object.entries(needs)) {
    expect(ids.has(id), id).toBe(true)
    expect(forms.length, id).toBeGreaterThan(0)
    for (const f of forms) expect(keys.has(f), `${id}: ${f}`).toBe(true)
  }
})

test('N5 and N4 patterns built on a verb form wait for it', () => {
  expect(needs['n5-te-kudasai']).toEqual(['te'])
  expect(needs['n5-nakereba']).toContain('nai')
  expect(needs['n4-sasete-kudasai']).toEqual(['causative', 'te'])
  expect(needs['n4-tara']).toEqual(['tara'])
  // Particles, です and adjective endings need no verb form.
  for (const id of ['n5-desu', 'n5-wa', 'n5-wo', 'n5-kunai', 'n5-katta']) expect(needs[id], id).toBeUndefined()
  // 215 N5 and N4 patterns: 138 need a form, 77 need none.
  const low = grammar.filter((g) => g.level === 'N5' || g.level === 'N4')
  expect(low).toHaveLength(215)
  expect(low.filter((g) => needs[g.id])).toHaveLength(138)
})
