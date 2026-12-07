import { Flag } from 'lucide-react'
import { reportUrl } from '@/lib/report'

/**
 * A quiet way to report a mistake: a small flag in the card’s corner, out of the way of learning.
 * Quiet by size, not by fading: the icon keeps the 3:1 a control’s graphic needs.
 * It names itself in full to screen readers and on hover.
 */
export function ReportMistake({ text, id }: { text: string; id: string }) {
  return (
    <a
      href={reportUrl(text, id)}
      target="_blank"
      rel="noreferrer"
      title="Report a mistake"
      className="relative grid size-9 place-items-center after:absolute after:-inset-1 rounded-full text-muted-foreground transition-[color,background-color,scale] duration-150 ease-out hover:bg-secondary hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none active:scale-[0.94]"
    >
      <Flag className="size-4" strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">Report a mistake (opens a form in a new tab)</span>
    </a>
  )
}
