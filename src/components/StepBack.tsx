import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * A step back inside a flow (the last card, the last question): a round ‹ beside the main button.
 * Leaving a page is BackLink’s job ("‹ Settings" above the title).
 */
export function StepBack({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <Button type="button" variant="secondary" aria-label={label} disabled={disabled} className="size-13 shrink-0 rounded-full" onClick={onClick}>
      <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
    </Button>
  )
}
