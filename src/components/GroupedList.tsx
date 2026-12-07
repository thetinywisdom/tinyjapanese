import type { ComponentProps, ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

/**
 * A group on a settings-like page: a small grey label, then its content (one card of rows, or a row of choices).
 * The label sits 8px above its group; the page puts groups 32px apart. A label never looks like what it labels.
 */
export function Group({
  label,
  labelId,
  id,
  extra,
  info,
  children,
}: {
  label: string
  labelId: string
  /** For linking to the group: /settings#start. */
  id?: string
  /** Quiet text on the right of the label, like "On this device only". */
  extra?: ReactNode
  /** An ⓘ button beside the label. */
  info?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={labelId} className="flex scroll-mt-8 flex-col gap-2">
      <div className="flex min-h-4 items-center justify-between gap-3 px-1">
        <h2 id={labelId} className="flex items-center gap-0.5 text-xs font-semibold text-muted-foreground">
          {label}
          {info}
        </h2>
        {extra && <span className="text-xs text-muted-foreground">{extra}</span>}
      </div>
      {children}
    </section>
  )
}

/** One card holding a group’s rows, divided by inset hairlines. */
export function RowCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul className={cn('overflow-hidden rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--border)]', className)}>{children}</ul>
  )
}

const rowClass = cn(
  'relative flex min-h-13 w-full items-center justify-between gap-3 px-4 text-start text-base font-medium text-foreground',
  // Touch has no hover: a press darkens the row at once, and it eases back on release.
  'transition-[background-color] duration-150 ease-out outline-none hover:bg-secondary/60 focus-visible:bg-secondary/60 active:bg-secondary active:duration-0',
  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  // The divider starts at the text, not the card’s edge, and the last row has none.
  'after:absolute after:start-4 after:end-0 after:bottom-0 after:h-px after:bg-border in-[li:last-child]:after:hidden',
)

function RowEnd({ value, icon }: { value?: ReactNode; icon?: ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 font-normal text-muted-foreground tabular-nums">
      {value}
      {icon ?? <ChevronRight className="size-4" aria-hidden="true" />}
    </span>
  )
}

/** A row that goes somewhere: its label, and its value in grey on the right. */
export function LinkRow({ to, label, value }: { to: string; label: string; value?: string }) {
  return (
    <li>
      <Link to={to} className={rowClass}>
        <span>{label}</span>
        <RowEnd value={value} />
      </Link>
    </li>
  )
}

/** A row that does something here, with an icon that says what. */
export function ActionRow({ label, icon, ...props }: { label: string; icon: ReactNode } & ComponentProps<'button'>) {
  return (
    <li>
      <button type="button" className={rowClass} {...props}>
        <span>{label}</span>
        <RowEnd icon={icon} />
      </button>
    </li>
  )
}

/** A row that labels a hidden input placed before it (a file picker): focusing the input lights the row. */
export function LabelRow({ label, icon, htmlFor, input }: { label: string; icon: ReactNode; htmlFor: string; input: ReactNode }) {
  return (
    <li>
      {input}
      <label
        htmlFor={htmlFor}
        className={cn(rowClass, 'cursor-pointer peer-focus-visible:bg-secondary/60 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-inset')}
      >
        <span>{label}</span>
        <RowEnd icon={icon} />
      </label>
    </li>
  )
}
