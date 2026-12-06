import { Sprout } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export default function ComingSoon({ title }: { title: string }) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
      <span aria-hidden="true" className="mb-2 grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
        <Sprout className="size-7" strokeWidth={2} />
      </span>
      <h1 className="text-[32px] leading-[1.1] font-extrabold tracking-[-0.02em]">{title}</h1>
      <p className="text-lg text-balance text-muted-foreground">This part of Tiny Japanese is still being built.</p>
      <Button asChild variant="secondary" className="mt-3 h-11 rounded-full px-6 text-[15px] font-bold">
        <Link to="/">Back to home</Link>
      </Button>
    </main>
  )
}
