import { useRegisterSW } from 'virtual:pwa-register/react'
import { watchForUpdates } from '@/lib/sw-updates'
import { UpdatePrompt } from './UpdatePrompt'

/** Registers the service worker and asks before switching to a new version. */
export default function PwaUpdater() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) watchForUpdates(registration)
    },
  })
  return (
    <UpdatePrompt
      needRefresh={needRefresh}
      onReload={() => void updateServiceWorker(true)}
      onDismiss={() => setNeedRefresh(false)}
    />
  )
}
