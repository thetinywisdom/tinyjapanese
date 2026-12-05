import { Component, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

/**
 * Catches a page that fails to load or render. After an update the old page
 * files are gone, so loading a page fails until the app reloads.
 */
export class RouteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-3 px-4 pb-8">
        <Card className="gap-2 rounded-3xl px-5 py-5 text-center">
          <h1 className="text-xl font-extrabold">This page didn't load</h1>
          <p className="text-sm text-muted-foreground">A newer version of Tiny Japanese is probably ready.</p>
        </Card>
        <Button className="h-12 w-full rounded-full text-[15px] font-bold" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </main>
    )
  }
}
