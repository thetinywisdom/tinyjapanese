import { RefreshCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface UpdatePromptProps {
  needRefresh: boolean
  onReload: () => void
  onDismiss: () => void
}

export function UpdatePrompt({ needRefresh, onReload, onDismiss }: UpdatePromptProps) {
  if (!needRefresh) return null
  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md">
      <Alert role="status" className="shadow-lg">
        <RefreshCw aria-hidden="true" />
        <AlertTitle>A new version is ready</AlertTitle>
        <AlertDescription>
          <p>Reload to get the latest lessons and fixes.</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={onReload}>
              Reload
            </Button>
            <Button size="sm" variant="ghost" onClick={onDismiss}>
              Not now
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  )
}
