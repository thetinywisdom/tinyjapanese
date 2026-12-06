import { Check } from 'lucide-react'
import { Toggle } from '@/components/ui/toggle'

/** Chips for one group of the filter sheet. Nothing picked means All; All clears the rest. */
export function Chips<T extends string>({
  name,
  options,
  picked,
  count,
  onChange,
}: {
  name: string
  options: { value: T; label: string }[]
  picked: T[]
  count: (v: T | null) => number
  onChange: (next: T[]) => void
}) {
  const several = picked.length > 1
  return (
    <div role="group" aria-label={name} className="flex flex-wrap gap-2">
      <Chip label="All" n={count(null)} on={picked.length === 0} onPress={() => onChange([])} />
      {options.map((o) => {
        const on = picked.includes(o.value)
        const n = count(o.value)
        return (
          <Chip
            key={o.value}
            label={o.label}
            n={n}
            on={on}
            tick={on && several}
            disabled={!on && n === 0}
            onPress={() => onChange(on ? picked.filter((p) => p !== o.value) : [...picked, o.value])}
          />
        )
      })}
    </div>
  )
}

function Chip({ label, n, on, tick, disabled, onPress }: { label: string; n: number; on: boolean; tick?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Toggle variant="outline" size="lg" pressed={on} disabled={disabled} onPressedChange={onPress} className="gap-1 px-4 font-bold">
      {tick && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
      {label}
      <span className="font-semibold tabular-nums opacity-70">{n.toLocaleString()}</span>
    </Toggle>
  )
}
