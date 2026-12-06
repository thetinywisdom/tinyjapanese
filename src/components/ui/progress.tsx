"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Progress as ProgressPrimitive } from "radix-ui"

/** `from`: grow from this value to `value` when it first shows. Screen readers get `value` straight away. */
function Progress({
  className,
  value,
  from,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & { from?: number }) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn(
        "relative flex h-3 w-full items-center overflow-x-hidden rounded-4xl bg-muted",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("size-full flex-1 bg-mastered transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]", from !== undefined && "animate-bar")}
        style={{
          transform: `translateX(-${100 - (value || 0)}%)`,
          ...(from !== undefined && { "--bar-from": `translateX(-${100 - from}%)` }),
        } as React.CSSProperties}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
