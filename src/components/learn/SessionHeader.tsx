import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useInRouterContext, useNavigate } from 'react-router'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

// 32px to see, 44px to tap (the ring around it reaches out 6px each side).
const leaveButton = 'relative size-8 shrink-0 rounded-full text-muted-foreground -ml-1.5 after:absolute after:-inset-1.5'

/**
 * The line above a lesson, a practice or a writing session: a way home, the session’s name,
 * how far along it is, and a thin bar. The way home is always there. When leaving would lose
 * answers (a practice), `confirm` asks once, calmly, with Keep going as the easy choice.
 */
export function SessionHeader({
  title,
  heading = false,
  pos,
  total,
  value,
  label,
  confirm,
  headingRef,
  leaveTo,
  leaveWhat,
  leaveBack,
}: {
  title: ReactNode
  /** The title is the page’s h1. */
  heading?: boolean
  pos?: number
  total?: number
  /** The bar’s value, 0–100. Left out, the bar follows pos of total. */
  value?: number
  label?: string
  /** What leaving loses, to ask before going. Left out, the button simply goes home. */
  confirm?: string
  headingRef?: React.Ref<HTMLHeadingElement>
  /** Where ✕ goes (home unless given), and how its question is worded. */
  leaveTo?: string
  leaveWhat?: { title: string; stay: string; leave: string }
  /** A step back instead of out: shown in the leave question. */
  leaveBack?: { label: string; onClick: () => void }
}) {
  // Outside the app’s router (a component test), there is nowhere to go back to.
  const routed = useInRouterContext()
  const shown = total && total > 1 && pos !== undefined
  const bar = value ?? (shown ? ((pos + 1) / total) * 100 : undefined)
  const Title = heading ? 'h1' : 'span'
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-1 text-base font-bold">
        {routed && <Leave confirm={confirm} to={leaveTo} what={leaveWhat} back={leaveBack} />}
        <Title
          ref={heading ? headingRef : undefined}
          tabIndex={heading && headingRef ? -1 : undefined}
          className="min-w-0 flex-1 truncate outline-none"
        >
          {title}
        </Title>
        {shown && (
          <span className="shrink-0 text-base font-semibold text-muted-foreground tabular-nums">
            {pos + 1} of {total}
          </span>
        )}
      </div>
      {bar !== undefined && <Progress value={bar} aria-label={label} className="h-1" />}
    </div>
  )
}

/** The way home: straight there, or after asking when leaving would lose something. */
export function Leave({
  confirm,
  to = '/',
  what = { title: 'Leave this round?', stay: 'Keep going', leave: 'Leave round' },
  className,
  back,
}: {
  back?: { label: string; onClick: () => void }
  confirm?: string
  to?: string
  what?: { title: string; stay: string; leave: string }
  className?: string
}) {
  const [asking, setAsking] = useState(false)
  const navigate = useNavigate()
  if (!confirm)
    return (
      <Button asChild variant="ghost" size="icon" className={className ?? leaveButton}>
        <Link to={to} aria-label="Leave and go to Today">
          <X className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </Button>
    )
  return (
    <>
      <Button variant="ghost" size="icon" className={className ?? leaveButton} aria-label={to === '/' ? 'Leave and go to Today' : what.leave} onClick={() => setAsking(true)}>
        <X className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
      </Button>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{what.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirm}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="default">{what.stay}</AlertDialogCancel>
            {back && (
              <AlertDialogAction variant="secondary" onClick={back.onClick}>
                {back.label}
              </AlertDialogAction>
            )}
            <AlertDialogAction variant="ghost" className="font-medium text-muted-foreground" onClick={() => navigate(to)}>
              {what.leave}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
