import { ChevronLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { cn } from '@/lib/utils'

/**
 * The way back from a page with no dock: "‹ Settings" above the title (design system: no dead end).
 * It goes back to where the learner came from, as it was; opened directly, it goes to `to`. `onBack` replaces both.
 */
export function BackLink({ to, label, className, onBack }: { to: string; label: string; className?: string; onBack?: () => void }) {
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => (onBack ? onBack() : location.key !== 'default' ? navigate(-1) : navigate(to))}
      className={cn(
        '-ml-2 flex h-11 shrink-0 items-center gap-0.5 self-start rounded-full pr-2 text-base font-bold outline-none transition-[scale] duration-150 ease-out focus-visible:ring-[3px] focus-visible:ring-ring active:scale-[0.96]',
        className,
      )}
    >
      <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
      {label}
    </button>
  )
}
