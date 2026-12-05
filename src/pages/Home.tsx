import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-start justify-center gap-4 px-4">
      <h1 className="text-4xl font-bold tracking-tight">Tiny Japanese</h1>
      <p className="text-muted-foreground">Learn Japanese from zero to N1, at your own pace.</p>
      <Button>Start</Button>
    </main>
  )
}
