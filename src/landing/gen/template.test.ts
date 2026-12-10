import { expect, test } from 'vitest'
import html from './template.html?raw'

// The landing page's words use curly quotes and apostrophes (can’t, “like this”), never straight ones.
const shown = html.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/\{\{[^}]*\}\}/g, '')

test('the landing page’s text has no straight quotes or apostrophes', () => {
  const text = shown
    .replace(/<[^>]*>/g, '\n')
    .split('\n')
    .map((t) => t.trim())
  expect(text.filter((t) => /['"]/.test(t))).toEqual([])
})

test('nor do its alt texts, labels and titles', () => {
  const said = [...shown.matchAll(/\s(?:alt|aria-label|title|placeholder)="([^"]*)"/g)].map((m) => m[1])
  expect(said.length).toBeGreaterThan(0)
  expect(said.filter((t) => t.includes("'"))).toEqual([])
})

test('its tags are whole: every sc-if closes, and no stray < or > shows as text', () => {
  expect(html.match(/<sc-if[\s>]/g)?.length).toBe(html.match(/<\/sc-if>/g)?.length)
  expect(html.match(/<\/[a-z0-9-]+(?=[^a-z0-9->])/g) ?? []).toEqual([])
  const text = shown.replace(/<[^>]*>/g, '\n').split('\n')
  expect(text.filter((t) => /[<>]/.test(t))).toEqual([])
})
