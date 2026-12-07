/**
 * The onboarding stair's notes: a soft pluck per right answer, climbing the C major pentatonic
 * (C5 D5 E5 G5 A5 C6 E6). Later wins add an octave shimmer, then a fifth; the last one rolls a little run upward.
 * Komichi's first sound. Anything that goes wrong (no Web Audio, autoplay rules) stays silent.
 */
const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.51]

let ctx: AudioContext | null = null

export function playWin(k: number) {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    ctx ??= new Ctor()
    const ac = ctx
    if (ac.state === 'suspended') void ac.resume()
    const now = ac.currentTime
    const pluck = (freq: number, at: number, peak: number) => {
      const osc = ac.createOscillator()
      const gain = ac.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now + at)
      gain.gain.linearRampToValueAtTime(peak, now + at + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.6)
      osc.connect(gain)
      gain.connect(ac.destination)
      osc.start(now + at)
      osc.stop(now + at + 0.65)
    }
    const f = NOTES[Math.min(k, NOTES.length - 1)]
    pluck(f, 0, 0.12 + 0.01 * k)
    if (k >= 2) pluck(f * 2, 0, 0.03)
    if (k >= 4) pluck(f * 1.5, 0.07, 0.05)
    if (k === NOTES.length - 1) {
      pluck(1046.5, 0.14, 0.07)
      pluck(1567.98, 0.24, 0.07)
      pluck(2093.0, 0.36, 0.08)
    }
  } catch {
    // no sound is fine
  }
}
