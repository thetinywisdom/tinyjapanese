import { useTheme } from "@/lib/theme-context"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

/**
 * Sonner pauses a toast while the pointer is over it, but not while it has keyboard focus. Undo must not run out
 * under someone reaching it with Tab (design system, Undo before confirm), so focus pauses it too: focus entering
 * the toaster counts as the pointer entering it, and focus leaving as the pointer leaving.
 */
function pauseWhileFocused(e: React.FocusEvent<HTMLDivElement>) {
  const toaster = e.currentTarget.querySelector('[data-sonner-toaster]')
  if (!toaster) return
  if (e.type === 'focus') toaster.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  else if (!e.currentTarget.contains(e.relatedTarget as Node | null))
    toaster.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body }))
}

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolved } = useTheme()

  return (
    <div onFocus={pauseWhileFocused} onBlur={pauseWhileFocused}>
    <Sonner
      theme={resolved}
      duration={5000}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
    </div>
  )
}

export { Toaster }
