import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { toRomaji } from 'wanakana'
import course from '@/content/course'

/** The right answer to the question on screen, worked out from the course data the way a learner would. */
export function rightAnswer(): { type: 'typed' | 'picked'; text: string } {
  const mark = document.querySelector('form mark')
  if (mark) {
    const word = mark.parentElement!.textContent!
    const start = [...(mark.previousSibling?.textContent ?? '')].length
    for (const k of course.kanji)
      for (const [i, r] of k.readings.entries()) {
        const h = k.highlights[i]
        if (r.example?.word === word && h?.start === start && [...word].slice(h.start, h.end).join('') === mark.textContent) return { type: 'typed', text: h.sound }
      }
    const w = course.words.find((x) => x.word === word)
    if (w) return { type: 'typed', text: w.reading }
    throw new Error(`no answer for ${word}`)
  }
  const prompt = screen.getByText('What does it mean?').nextElementSibling!.textContent!
  const meaning = course.kanji.find((k) => k.char === prompt)?.meaning ?? course.words.find((w) => w.word === prompt)?.meaning
  if (!meaning) throw new Error(`no meaning for ${prompt}`)
  return { type: 'picked', text: meaning }
}

/** Answers the question on screen, right or wrong, and moves on past "Right" or the how-it-works panel. */
export async function answer(user: UserEvent, right = true) {
  const a = rightAnswer()
  if (a.type === 'typed') await user.type(screen.getByRole('textbox'), `${right ? toRomaji(a.text) : 'zzz'}{Enter}`)
  else {
    const choice = right ? a.text : screen.getAllByRole('button').map((b) => b.textContent!).find((t) => t !== a.text)!
    await user.click(screen.getByRole('button', { name: choice }))
  }
  await user.click(screen.getByRole('button', { name: right ? 'Next' : 'Continue' }))
}
