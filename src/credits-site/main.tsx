import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronLeft } from 'lucide-react'
import '../index.css'
import { CreditsPage } from '../pages/Credits'

/** The Credits page on the Komichi site (getkomichi.com/credits), reached from the landing page's footer. */
const home = (
  <a href="/" className="-ml-2 flex h-11 items-center gap-0.5 self-start rounded-full pr-2 text-base font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
    <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
    Komichi
  </a>
)

// The link home at the top and again at the end, above a line, as on the Terms page: the page never ends in a dead end.
createRoot(document.getElementById('credits')!).render(
  <StrictMode>
    <div className="pt-4">
      <CreditsPage back={home} end={<footer className="mt-4 flex border-t border-border pt-4">{home}</footer>} />
    </div>
  </StrictMode>,
)
