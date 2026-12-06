import { Sprout } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'

/**
 * A page that isn't here: one that is still being built, or an address that doesn't exist. It names what
 * happened and offers one way forward (design system: no dead end).
 */
export default function ComingSoon({ title, note = 'Coming soon' }: { title: string; note?: string | null }) {
  return <EmptyState icon={Sprout} title={title} note={note} actions={[{ to: '/', label: 'Back to Today' }]} />
}
