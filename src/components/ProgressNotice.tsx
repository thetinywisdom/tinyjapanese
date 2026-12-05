import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useProgress } from '@/lib/progress/useProgress'

/** Tells the learner when progress can't be saved or had to start fresh. */
export function ProgressNotice() {
  const { saved, status } = useProgress()
  if (status === 'newer') {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Your progress is from a newer version</AlertTitle>
        <AlertDescription>Reload this page to get the newer version of Tiny Japanese and carry on where you left off.</AlertDescription>
      </Alert>
    )
  }
  if (status === 'corrupt-unkept') {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Your saved progress couldn't be read</AlertTitle>
        <AlertDescription>
          There's no room on this device to keep a copy, so Tiny Japanese has left it as it is. You can keep learning, but it won't be
          remembered after you close this tab.
        </AlertDescription>
      </Alert>
    )
  }
  if (!saved) {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Progress can't be saved in this browser</AlertTitle>
        <AlertDescription>You can keep learning, but it won't be remembered after you close this tab.</AlertDescription>
      </Alert>
    )
  }
  if (status === 'corrupt') {
    return (
      <Alert role="status">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Your saved progress couldn't be read</AlertTitle>
        <AlertDescription>Tiny Japanese started fresh. A copy of the old data was kept on this device.</AlertDescription>
      </Alert>
    )
  }
  return null
}
