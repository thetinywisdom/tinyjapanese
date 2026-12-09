import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { BottomBar } from '@/components/BottomBar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** A way forward: a link, or a button that opens something on this page (a sheet). */
export type EmptyAction = { label: string; primary?: boolean } & ({ to: string; onClick?: never } | { onClick: () => void; to?: never })

/**
 * A page with nothing in it yet (design system: no dead end). Its mark, title, a line at most, and the ways forward,
 * centred on the screen, with the ways forward in the bottom bar, so every empty page looks the same.
 */
export function EmptyState({
  icon: Icon,
  title,
  titleLang,
  titleClassName,
  titleAs = 'h1',
  note,
  actions,
  children,
}: {
  /** Left out where the title is itself the picture, as a grammar pattern is. */
  icon?: LucideIcon
  title: ReactNode
  /** The title's language, and classes added to it (a Japanese title takes the Japanese font). */
  titleLang?: string
  titleClassName?: string
  /** The page’s own heading by default; a page whose h1 is elsewhere passes 'p'. */
  titleAs?: 'h1' | 'p'
  note?: ReactNode
  actions: EmptyAction[]
  children?: ReactNode
}) {
  const Title = titleAs
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-1rem)] w-full max-w-[480px] flex-col items-center justify-center gap-2 px-4 pb-6 text-center sm:px-6">
      {children}
      {Icon && (
        <span aria-hidden="true" className="animate-rise mb-4 grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-7" strokeWidth={2} />
        </span>
      )}
      <Title lang={titleLang} className={cn('animate-rise text-3xl font-bold tracking-[-0.01em] text-balance', titleClassName)}>
        {title}
      </Title>
      {note && <p className="animate-rise text-base text-pretty text-muted-foreground">{note}</p>}
      {/* The ways forward sit in the bottom bar, as on every other screen; the mark and title stay centred above. */}
      <BottomBar className="animate-rise [animation-delay:60ms]">
        {actions.map((a) =>
          a.to !== undefined ? (
            <Button key={a.label} asChild variant={a.primary ? 'default' : 'secondary'} className={cn('h-13 w-full rounded-full text-base font-bold')}>
              <Link to={a.to}>{a.label}</Link>
            </Button>
          ) : (
            <Button key={a.label} variant={a.primary ? 'default' : 'secondary'} className={cn('h-13 w-full rounded-full text-base font-bold')} onClick={a.onClick}>
              {a.label}
            </Button>
          ),
        )}
      </BottomBar>
    </main>
  )
}
