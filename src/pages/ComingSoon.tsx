import { Sprout } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/**
 * A page that isn't here: one that is still being built, or an address that doesn't exist. It names what
 * happened and offers one way forward (design system: no dead end).
 */
export default function ComingSoon({ title, note = 'Coming soon' }: { title: string; note?: string | null }) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-2 px-4 py-16 text-center sm:px-6">
      <span aria-hidden="true" className="mb-4 grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
        <Sprout className="size-7" strokeWidth={2} />
      </span>
      <h1 className="text-3xl font-bold tracking-[-0.01em]">{title}</h1>
      {note && <p className="text-base text-muted-foreground">{note}</p>}
      <Button asChild variant="secondary" className="mt-6 h-11 rounded-full px-6 text-base font-bold">
        <Link to="/">Back to home</Link>
      </Button>
    </main>
  )
}
