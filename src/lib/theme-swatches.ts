import type { ColorTheme } from './theme'

/** Each colour theme's own colours, light and dark, so the Theme choices on Settings can show all three at once (from the design system's tokens.json). */
export interface Swatch {
  page: string
  mastered: string
  onMastered: string
  edge: string
  soft: string
  fill: string
  ink: string
  muted: string
}

export const SWATCHES: Record<ColorTheme, Record<'light' | 'dark', Swatch>> = {
  ai: {
    light: { page: '#f0f7ff', mastered: '#415cb2', onMastered: '#f0f7ff', edge: '#415cb2', soft: '#dfe8fc', fill: '#c6d4f6', ink: '#131c32', muted: '#54607a' },
    dark: { page: '#0a0f1b', mastered: '#85a6ff', onMastered: '#0a0f1b', edge: '#85a6ff', soft: '#1d2433', fill: '#313e61', ink: '#e4ebfb', muted: '#a0abc2' },
  },
  midori: {
    light: { page: '#f1f9f7', mastered: '#00786a', onMastered: '#f1f9f7', edge: '#00786a', soft: '#e1eae8', fill: '#bcdcd6', ink: '#151f1d', muted: '#576461' },
    dark: { page: '#0b1110', mastered: '#57bfaf', onMastered: '#0b1110', edge: '#57bfaf', soft: '#1e2624', fill: '#224841', ink: '#e6edeb', muted: '#a3aeab' },
  },
  kin: {
    light: { page: '#faf6ef', mastered: '#edb333', onMastered: '#221c12', edge: '#ba8416', soft: '#ece7de', fill: '#e6d2ae', ink: '#221c12', muted: '#665f54' },
    dark: { page: '#120f0a', mastered: '#d9a00f', onMastered: '#120f0a', edge: '#d9a00f', soft: '#28231c', fill: '#513c0e', ink: '#efebe4', muted: '#b0aaa0' },
  },
}
