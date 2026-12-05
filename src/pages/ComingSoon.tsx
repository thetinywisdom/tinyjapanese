import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export default function ComingSoon({ title }: { title: string }) {
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 py-16 sm:px-6">
      <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.02em]">{title}</h1>
      <p className="text-lg text-muted-foreground">This part of Tiny Japanese is still being built.</p>
      <Button asChild variant="secondary" className="rounded-full">
        <Link to="/">Back to home</Link>
      </Button>
    </main>
  )
}
