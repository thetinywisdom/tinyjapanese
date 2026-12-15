import { useEffect, type RefObject } from 'react'

/** The top of the night sky, as in layout.css. */
const NIGHT = '#070a24'

/**
 * Safari and Chrome on a phone colour their own bars from the page, and the features are dark. While that part is
 * behind a bar, <html> has `dark-top` or `dark-bottom`, and layout.css shows the dark strip the bar takes its colour from.
 */
export function useBarColours(dark: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement
    const theme = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
    const light = theme?.content
    let frame = 0
    const look = () => {
      frame = 0
      const { top, bottom } = dark.current!.getBoundingClientRect()
      const behindTop = top <= 1 && bottom > 1
      html.classList.toggle('dark-top', behindTop)
      html.classList.toggle('dark-bottom', top < innerHeight - 1 && bottom >= innerHeight - 1)
      if (theme) theme.content = behindTop ? NIGHT : light!
    }
    const soon = () => void (frame ||= requestAnimationFrame(look))
    addEventListener('scroll', soon, { passive: true })
    addEventListener('resize', soon)
    return () => {
      removeEventListener('scroll', soon)
      removeEventListener('resize', soon)
      cancelAnimationFrame(frame)
      html.classList.remove('dark-top', 'dark-bottom')
    }
  }, [dark])
}
