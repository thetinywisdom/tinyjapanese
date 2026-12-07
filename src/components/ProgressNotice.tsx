import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useProgress } from '@/lib/progress/useProgress'

/** Tells the learner when progress can’t be saved or had to start fresh. */
export function ProgressNotice() {
  const { saved, status } = useProgress()
  if (status === 'newer') {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Your progress is from a newer version</AlertTitle>
        <AlertDescription>Reload the page to update Komichi, then carry on where you left off.</AlertDescription>
      </Alert>
    )
  }
  if (status === 'corrupt-unkept') {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Your saved progress couldn’t be read</AlertTitle>
        <AlertDescription>
          There’s no room on this device for a copy, so Komichi left it as it is. You can keep learning, but nothing new is
          saved after you close this tab.
        </AlertDescription>
      </Alert>
    )
  }
  if (!saved) {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Progress can’t be saved in this browser</AlertTitle>
        <AlertDescription>You can keep learning, but nothing is saved after you close this tab.</AlertDescription>
      </Alert>
    )
  }
  if (status === 'corrupt') {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Your saved progress couldn’t be read</AlertTitle>
        <AlertDescription>Komichi started fresh and kept a copy of the old data on this device.</AlertDescription>
      </Alert>
    )
  }
  return null
}
