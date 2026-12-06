import { useId, useRef, useState, type ChangeEvent } from 'react'
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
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

const THEMES: { value: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'Match device', icon: Monitor },
]

/** A choice as a whole tile to tap; the picked one takes a teal edge and a faint teal wash. */
const option = cn(
  'group/option flex cursor-pointer rounded-2xl border border-border bg-card px-4 py-3 leading-snug',
  'transition-[border-color,background-color,scale] duration-150 ease-out hover:bg-secondary/50 active:scale-[0.98]',
  'has-data-checked:border-primary has-data-checked:bg-primary/[0.06] has-focus-visible:ring-[3px] has-focus-visible:ring-ring',
)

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
      <h1 className="text-4xl leading-[1.05] font-bold tracking-[-0.02em]">Settings</h1>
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
            className="grid grid-cols-3 gap-2"
          >
            {THEMES.map((t) => (
              <Label key={t.value} htmlFor={`theme-${t.value}`} className={cn(option, 'flex-col items-center gap-2 py-4 text-center')}>
                <t.icon
                  className="size-5 text-muted-foreground transition-colors group-has-data-checked/option:text-primary"
                  aria-hidden="true"
                />
                {t.label}
                <RadioGroupItem id={`theme-${t.value}`} value={t.value} className="sr-only" />
              </Label>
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
            className="grid gap-2"
          >
            {STARTS.map((s) => (
              <Label key={s.value} htmlFor={`start-${s.value}`} className={cn(option, 'items-start gap-3')}>
                <RadioGroupItem id={`start-${s.value}`} value={s.value} className="mt-0.5" />
                <span className="flex flex-col items-start gap-0.5">
                  {s.label}
                  <span className="text-base font-normal text-muted-foreground">{s.hint}</span>
                </span>
              </Label>
            ))}
          </RadioGroup>
          <p className="text-base text-muted-foreground">
            Not sure?{' '}
            <Link to="/placement" className="font-bold text-foreground underline underline-offset-4">
              Take the short test
            </Link>
          </p>
          <div className="grid gap-1 border-t pt-4">
            <p className="text-base font-bold">Verb forms and grammar have their own level</p>
            <p className="text-base text-muted-foreground">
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
          <p role="status" className="text-base font-semibold text-foreground">
            {done}
          </p>
          {error && (
            <p role="alert" className="text-base font-semibold text-incorrect">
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
