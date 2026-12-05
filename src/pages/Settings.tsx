import { useId, useRef, useState, type ChangeEvent } from 'react'
import { ProgressNotice } from '@/components/ProgressNotice'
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
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import course from '@/content/course'
import { previewHistory } from '@/learn/preview'
import { exportBackup, importBackup, type ImportResult } from '@/lib/progress/backup'
import type { Progress } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import type { ThemeChoice } from '@/lib/theme'
import { cn } from '@/lib/utils'

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'Match device' },
]

const REASONS: Record<Extract<ImportResult, { ok: false }>['reason'], string> = {
  'not-json': "This file isn't a Tiny Japanese backup.",
  'wrong-app': "This file isn't a Tiny Japanese backup.",
  'newer-version': 'This backup comes from a newer version. Reload the app and try again.',
  invalid: "This backup is damaged and can't be restored.",
}

function localDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** `preview`: the preview build, which can fill in made-up practice history to show what a review looks like. */
export default function Settings({ preview = import.meta.env.VITE_PREVIEW === '1' }: { preview?: boolean }) {
  const { progress, update } = useProgress()
  const [pending, setPending] = useState<Progress | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const fileId = useId()

  function backUp() {
    const blob = new Blob([exportBackup(progress)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tinyjapanese-backup-${localDate()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function chooseFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const result = importBackup(await file.text())
    setDone('')
    if (result.ok) {
      setError(null)
      setPending(result.progress)
    } else {
      setError(REASONS[result.reason])
    }
  }

  function fillHistory() {
    update((p) => ({ ...p, items: previewHistory(course, Date.now()) }))
    setDone('Practice history filled in. Open Review to see a kanji become well known.')
  }

  function replace() {
    if (!pending) return
    const restored = pending
    update(() => restored)
    setPending(null)
    setDone('Progress restored.')
  }

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-10 sm:px-6">
      <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.02em]">Settings</h1>
      <ProgressNotice />

      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            aria-label="Theme"
            value={progress.settings.theme}
            onValueChange={(v) => update((p) => ({ ...p, settings: { ...p.settings, theme: v as ThemeChoice } }))}
            className="flex flex-wrap gap-x-6 gap-y-3"
          >
            {THEMES.map((t) => (
              <div key={t.value} className="flex items-center gap-2">
                <RadioGroupItem id={`theme-${t.value}`} value={t.value} />
                <Label htmlFor={`theme-${t.value}`}>{t.label}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your progress</CardTitle>
          <CardDescription>
            Progress stays on this device. Back it up to keep a copy, or to move it to another browser.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3">
            <Button onClick={backUp}>Back up progress</Button>
            <input
              ref={fileRef}
              id={fileId}
              type="file"
              accept="application/json,.json"
              className="peer sr-only"
              onChange={chooseFile}
            />
            <label
              htmlFor={fileId}
              className={cn(
                buttonVariants({ variant: 'secondary' }),
                'peer-focus-visible:border-ring peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring',
              )}
            >
              Restore from a file
            </label>
            {preview && (
              <Button variant="outline" onClick={fillHistory}>
                Fill in practice history
              </Button>
            )}
          </div>
          <p role="status" className="text-sm font-semibold text-correct">
            {done}
          </p>
          {error && (
            <p role="alert" className="text-sm font-semibold text-incorrect">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your current progress with this backup?</AlertDialogTitle>
            <AlertDialogDescription>
              The progress saved on this device will be replaced by the backup. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={replace}>Replace progress</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
