import { describe, expect, it } from 'vitest'
import { logo } from './logo-html'

// The Nobimichi logo as set on Dec 24 (the second set): の び on top, み ち below and to the right, overlapping and turned, ち in front, then the name.
// The numbers are theirs, at a 16 px stone; everything grows with the stone.
const draw = (size: number) => {
  const box = document.createElement('div')
  box.innerHTML = logo(size)
  return box.querySelector<HTMLElement>('.klogo')!
}
const px = (value: string) => Number.parseFloat(value)
const stones = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.kstone')]

describe('the logo', () => {
  it('is one image named Nobimichi, as wide and tall as the stones with their white edges and the name', () => {
    const el = draw(16)
    expect(el.getAttribute('role')).toBe('img')
    expect(el.getAttribute('aria-label')).toBe('Nobimichi')
    expect(px(el.style.width)).toBeCloseTo(178.14, 1)
    expect(px(el.style.height)).toBeCloseTo(38.64, 1)
  })

  it('has の, び, み and ち from back to front, each in its colour', () => {
    const all = stones(draw(16))
    expect(all.map((s) => s.className)).toEqual(['kstone k0', 'kstone k1', 'kstone k2', 'kstone k3'])
    expect(all.map((s) => s.querySelector('svg')!.getAttribute('viewBox'))).toEqual(['88 -774 823 823', '93 -859 901 901', '76 -790 852 852', '26 -827 895 895'])
  })

  it('puts each stone in its own place, turned around its own middle', () => {
    const all = stones(draw(16))
    const middles = all.map((s) => [px(s.style.left) + px(s.style.width) / 2, px(s.style.top) + px(s.style.height) / 2])
    ;[[10.3487, 12.437], [27.7487, 10.237], [23.3487, 28.237], [40.1487, 25.037]].forEach(([x, y], i) => {
      expect(middles[i][0]).toBeCloseTo(x, 1)
      expect(middles[i][1]).toBeCloseTo(y, 1)
    })
    expect(all.map((s) => s.style.rotate)).toEqual(['-6deg', '4deg', '7deg', '-5deg'])
    expect(all.map((s) => px(s.style.width))).toEqual([16, 16, 16, 16])
  })

  it('puts the name where the Brand Designer drew it', () => {
    const name = draw(16).querySelector<SVGElement>(':scope > svg')!
    expect(name.getAttribute('viewBox')).toBe('94 -1552 8442 3104')
    expect(px(name.style.left)).toBeCloseTo(58.53, 1)
    expect(px(name.style.top)).toBeCloseTo(6.63, 1)
    expect(px(name.style.width)).toBeCloseTo(119.62, 1)
    expect(px(name.style.height)).toBeCloseTo(43.98, 1)
  })

  it('grows all of it with the stone, the white edge too', () => {
    const el = draw(17.6)
    expect(px(el.style.width)).toBeCloseTo(195.95, 1)
    expect(px(el.style.height)).toBeCloseTo(42.5, 1)
    expect(px(el.style.getPropertyValue('--edge'))).toBeCloseTo(2.2, 2)
    const first = stones(el)[0]
    expect(px(first.style.left) + 8.8).toBeCloseTo((10.3487 * 17.6) / 16, 1)
    expect(px(el.querySelector<SVGElement>(':scope > svg')!.style.width)).toBeCloseTo(7.4761 * 17.6, 1)
  })
})
