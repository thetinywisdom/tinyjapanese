import { useId, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router'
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
import type { Progress, StartLevel } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import type { ThemeChoice } from '@/lib/theme'
import { cn } from '@/lib/utils'

/** Where Learn new starts. Later levels join as their lessons arrive. */
const STARTS: { value: StartLevel; label: string; hint: string }[] = [
  { value: 'kana', label: 'Kana', hint: 'Hiragana and katakana, then the first kanji' },
  { value: 'N5', label: 'N5 kanji', hint: 'For learners who can read kana' },
  { value: 'N4', label: 'N4 kanji', hint: 'Skips N5: its kanji count as known' },
  { value: 'N3', label: 'N3 kanji', hint: 'Skips N5 and N4' },
]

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
    setDone('Practice history filled in. Open Review to see a kanji become mastered.')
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
          <CardTitle>Where lessons start</CardTitle>
          <CardDescription>Learn new teaches from here. Anything you've already learned stays learned.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <RadioGroup
            aria-label="Where lessons start"
            value={progress.settings.startLevel ?? (Object.keys(progress.items).length ? 'N5' : '')}
            onValueChange={(v) => update((p) => ({ ...p, settings: { ...p.settings, startLevel: v as StartLevel } }))}
            className="grid gap-3"
          >
            {STARTS.map((s) => (
              <div key={s.value} className="flex items-start gap-2">
                <RadioGroupItem id={`start-${s.value}`} value={s.value} className="mt-0.5" />
                <Label htmlFor={`start-${s.value}`} className="flex flex-col items-start gap-0.5">
                  {s.label}
                  <span className="text-sm font-normal text-muted-foreground">{s.hint}</span>
                </Label>
              </div>
            ))}
          </RadioGroup>
          <p className="text-sm text-muted-foreground">
            Not sure?{' '}
            <Link to="/placement" className="font-bold text-foreground underline underline-offset-4">
              Take the short test
            </Link>
          </p>
          <div className="grid gap-1 border-t pt-4">
            <p className="text-sm font-bold">Verb forms and grammar have their own level</p>
            <p className="text-sm text-muted-foreground">
              A short test for each marks what you already know as mastered. It comes back in Review now and then.
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button asChild variant="secondary" size="sm" className="rounded-full font-bold">
                <Link to="/placement/verbs">Verb forms test</Link>
              </Button>
              <Button asChild variant="secondary" size="sm" className="rounded-full font-bold">
                <Link to="/placement/grammar">Grammar test</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your progress</CardTitle>
          <CardDescription>Progress stays on this device. Back it up to keep a copy, or to move it to another browser.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3">
            <Button onClick={backUp}>Back up progress</Button>
            <input ref={fileRef} id={fileId} type="file" accept="application/json,.json" className="peer sr-only" onChange={chooseFile} />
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
