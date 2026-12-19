import { afterEach, expect, it, vi } from 'vitest'
import { enter } from './enter'

afterEach(() => vi.unstubAllGlobals())

// The build writes 630ms as .63s.
it.each(['630ms', '.63s', '0.63s'])('reads a time of %s as 630 milliseconds', (time) => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const screen = document.createElement('div')
  screen.innerHTML = `<p class="joined" style="--spring-settle-time: ${time}"></p>`
  const moves: [Keyframe[], KeyframeAnimationOptions][] = []
  for (const el of [screen, screen.firstElementChild!]) el.animate = (frames, options) => void moves.push([frames as Keyframe[], options as KeyframeAnimationOptions]) as unknown as Animation
  document.body.replaceChildren(screen)
  enter(screen, 'thanks')
  expect(moves.filter(([[from]]) => from.translate).map(([, { duration }]) => duration)).toEqual([630])
})
