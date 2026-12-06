import { Menu, Settings } from 'lucide-react'
import { useRef } from 'react'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/learn', label: 'Learn' },
  { to: '/diary', label: 'Diary' },
  { to: '/progress', label: 'Progress' },
  { to: '/about', label: 'About' },
]

export function SiteHeader() {
  const picked = useRef(false)
  return (
    // Stays in reach on long pages, over a soft veil of the page colour, so home is always one tap away.
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-4 sm:px-6">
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
        <nav aria-label="Main" className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 sm:flex">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-full px-3 py-2 text-base font-semibold transition-[color,background-color,scale] duration-150 ease-out active:scale-[0.96]',
                      isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-lg" className="relative rounded-full after:absolute after:-inset-0.5 sm:hidden" aria-label="Menu">
                <Menu aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            {/* A page picked from the menu takes the focus; Escape gives it back to the menu button. */}
            <DropdownMenuContent
              align="end"
              onCloseAutoFocus={(e) => {
                if (picked.current) e.preventDefault()
                picked.current = false
              }}
            >
              {NAV.map((item) => (
                <DropdownMenuItem key={item.to} asChild onSelect={() => (picked.current = true)}>
                  <NavLink to={item.to} className="aria-[current=page]:font-bold">
                    {item.label}
                  </NavLink>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button asChild variant="ghost" size="icon-lg" className="relative ml-1 rounded-full after:absolute after:-inset-0.5 sm:ml-2">
            <Link to="/settings" aria-label="Settings">
              <Settings aria-hidden="true" />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
