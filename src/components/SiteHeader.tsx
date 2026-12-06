import { Link } from 'react-router'

/** The top bar: the name, which always leads home. Getting around is the dock's job (NavDock). */
export function SiteHeader() {
  return (
    // Stays in reach on long pages, over a soft veil of the page colour, so home is always one tap away.
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center px-4 sm:px-6">
        <Link
          to="/"
          className="group/logo -ml-2 flex items-center gap-2 rounded-full px-2 py-1.5 font-bold tracking-[-0.2px] transition-[scale] duration-150 ease-out active:scale-[0.97]"
        >
          <span
            aria-hidden="true"
            data-hop=""
            className="size-2.5 rounded-full bg-mastered transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/logo:scale-125"
          />
          Tiny Japanese
        </Link>
      </div>
    </header>
  )
}
