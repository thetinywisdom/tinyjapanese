import { StrictMode, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronLeft } from 'lucide-react'
import '../index.css'
import './privacy-site.css'
import { countVisit } from '../landing/count'
import { SECTIONS, SHORT, TITLE, UPDATED } from './content'

/** The Privacy Policy on the Komichi site (getkomichi.com/privacy/), reached from every page's footer. */
const home = (
  <a
    href="/"
    className="-ml-2 flex h-11 items-center gap-0.5 self-start rounded-full pr-2 text-base font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
  >
    <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
    Komichi
  </a>
)

const link =
  'inline-flex min-h-11 items-center rounded-sm px-1 text-base text-muted-foreground underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring'

// Body text: lists and paragraphs spaced as in the Credits page's notes.
const prose =
  'text-base leading-7 [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:mb-1.5 [&_p]:mb-3 [&_strong]:font-bold [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5'

// The Japanese notice: 20px on a 44px line, so its readings (0.6em) are 12px and never touch the line above.
const proseJa =
  'text-xl leading-11 [&_h3]:mt-6 [&_h3]:mb-0 [&_h3]:text-xl [&_h3]:leading-11 [&_h3]:font-bold [&_li]:mb-2 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6'

countVisit('privacy')

/**
 * The page is drawn after the browser has looked for #counting or #gaibu-soshin (the footers link
 * to both), so it goes there itself once drawn, and again once the fonts are in.
 */
function AtAnchor({ children }: { children: ReactNode }) {
  useEffect(() => {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!el) return
    el.scrollIntoView()
    // Fonts arriving can move it down a little: go again once they're in, unless the reader has scrolled.
    const at = scrollY
    document.fonts?.ready.then(() => scrollY === at && el.scrollIntoView())
  }, [])
  return children
}

createRoot(document.getElementById('privacy')!).render(
  <StrictMode>
    <AtAnchor>
      <main className="mx-auto flex w-full max-w-[640px] flex-col gap-8 px-4 pt-5 pb-12 sm:px-6">
        <div className="grid gap-2">
          {home}
          <h1 className="text-3xl font-bold tracking-[-0.01em]">{TITLE}</h1>
          <p className="text-base text-muted-foreground">Last updated {UPDATED}</p>
          <p className="mt-2 rounded-2xl bg-card px-4 py-3 text-base leading-7 shadow-[inset_0_0_0_1px_var(--border)]">{SHORT}</p>
        </div>

        {SECTIONS.map((s, i) => {
          const ja = s.lang === 'ja'
          return (
            <section
              key={i}
              id={s.id}
              lang={s.lang}
              aria-labelledby={`p${i}`}
              className={`scroll-mt-4 ${ja ? 'border-t border-border pt-8 font-jp' : ''}`}
            >
              <h2 id={`p${i}`} className={`mb-2 text-xl font-bold ${ja ? 'leading-11' : ''}`}>
                {s.title}
              </h2>
              <div className={ja ? proseJa : prose}>{s.body}</div>
            </section>
          )
        })}

        <footer className="flex flex-wrap items-center gap-x-3 border-t border-border pt-4">
          {home}
          <a href="/credits/" className={link}>
            Credits
          </a>
        </footer>
      </main>
    </AtAnchor>
  </StrictMode>,
)
