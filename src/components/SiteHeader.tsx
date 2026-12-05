import { Menu, Settings } from 'lucide-react'
import { useRef } from 'react'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { ThemeToggle } from './ThemeToggle'

const NAV = [
  { to: '/learn', label: 'Learn' },
  { to: '/diary', label: 'Diary' },
  { to: '/progress', label: 'Progress' },
  { to: '/about', label: 'About' },
]

export function SiteHeader() {
  const picked = useRef(false)
  return (
    <header className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-4 sm:px-6">
      <Link to="/" className="flex items-center gap-2 rounded-md font-extrabold tracking-[-0.2px]">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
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
                    'rounded-full px-3 py-2 text-sm font-semibold transition-colors',
                    isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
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
            <Button variant="ghost" size="icon" className="rounded-full sm:hidden" aria-label="Menu">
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
                <Link to={item.to}>{item.label}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button asChild variant="ghost" size="icon" className="ml-1 rounded-full sm:ml-2">
          <Link to="/settings" aria-label="Settings">
            <Settings aria-hidden="true" />
          </Link>
        </Button>
        <ThemeToggle />
      </nav>
    </header>
  )
}
