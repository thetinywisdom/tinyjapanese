import { Link } from 'react-router'
import { Logo } from './Logo'

/** The top bar: the name, which always leads home. Getting around is the dock's job (NavDock). */
export function SiteHeader() {
  return (
    // Stays in reach on long pages, over a soft veil of the page colour, so home is always one tap away.
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-center px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center rounded-xl px-2 py-1.5 transition-[scale] duration-150 ease-out active:scale-[0.97]"
        >
          <Logo stone={18} />
        </Link>
      </div>
    </header>
  )
}
