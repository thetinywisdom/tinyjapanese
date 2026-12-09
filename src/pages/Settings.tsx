import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Check, Download, Info, Monitor, Moon, Sun, Upload, Volume2, VolumeX, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ProgressNotice } from '@/components/ProgressNotice'
import { ActionRow, Group, LabelRow, LinkRow, RowCard } from '@/components/GroupedList'
import { ItemTile } from '@/components/learn/ItemTile'
import { Ruby } from '@/components/learn/Ruby'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import course from '@/content/course'
import type { Furigana } from '@/content/types'
import { PREVIEW_STATES, previewHistory, previewState } from '@/learn/preview'
import { FILL_LEVELS as M } from '@/learn/schedule'
import { exportBackup, importBackup, type ImportResult } from '@/lib/progress/backup'
import type { Progress, Settings as SettingsData, StartLevel } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { prefersDark, resolveTheme, type ColorTheme, type ThemeChoice } from '@/lib/theme'
import { SWATCHES, type Swatch } from '@/lib/theme-swatches'
import { cn } from '@/lib/utils'

const COLORS: { value: ColorTheme; label: string; kanji: Furigana }[] = [
  { value: 'ai', label: 'Ai', kanji: [['藍', 'あい']] },
  { value: 'midori', label: 'Midori', kanji: [['緑', 'みどり']] },
  { value: 'kin', label: 'Kin', kanji: [['金', 'きん']] },
]

const APPEARANCES: { value: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Match device', icon: Monitor },
]

/** Where Learn new starts, each shown by a character from it. Later levels join as their lessons arrive. */
const STARTS: { value: StartLevel; label: string; sample: string; hint: string }[] = [
  { value: 'kana', label: 'Kana', sample: 'あ', hint: 'Hiragana and katakana, then N5 kanji.' },
  { value: 'N5', label: 'N5', sample: '日', hint: 'Skips kana.' },
  { value: 'N4', label: 'N4', sample: '習', hint: 'Skips kana and N5 kanji.' },
  { value: 'N3', label: 'N3', sample: '政', hint: 'Skips kana, N5 and N4 kanji.' },
  { value: 'N2', label: 'N2', sample: '械', hint: 'Skips kana and N5 to N3 kanji.' },
  { value: 'N1', label: 'N1', sample: '曖', hint: 'Skips kana and N5 to N2 kanji.' },
]

const REASONS: Record<Extract<ImportResult, { ok: false }>['reason'], string> = {
  'not-json': "This file isn’t a Komichi backup.",
  'wrong-app': "This file isn’t a Komichi backup.",
  'newer-version': 'This backup is from a newer version of Komichi. Reload the page, then try again.',
  invalid: "This backup is damaged, so it can’t be restored. Try another backup file.",
}

function localDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const learnedCount = (p: Progress) => new Intl.NumberFormat().format(Object.keys(p.items).length)

/**
 * A choice as a card to tap, shown inline: two to four side by side. The picked one gets an ink outline and a
 * check, never the theme colour. `children` shows what the choice does (sample tiles, an icon, a character).
 */
function ChoiceCard({ id, value, label, children }: { id: string; value: string; label: ReactNode; children: ReactNode }) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'group/choice relative flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-2xl bg-card px-1 pt-4 pb-3 text-center',
        'shadow-[inset_0_0_0_1px_var(--border)] transition-[box-shadow,scale] duration-150 ease-out active:scale-[0.96]',
        'has-data-checked:shadow-[inset_0_0_0_2px_var(--foreground)]',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
      )}
    >
      <RadioGroupItem id={id} value={value} className="sr-only" />
      <span
        aria-hidden="true"
        className="absolute -top-1.5 -right-1.5 grid size-5 scale-50 place-items-center rounded-full bg-foreground text-background opacity-0 shadow-[0_0_0_2px_var(--background)] transition-[opacity,scale] duration-200 ease-out group-has-data-checked/choice:scale-100 group-has-data-checked/choice:opacity-100"
      >
        <Check className="size-3" strokeWidth={3} />
      </span>
      {children}
      <span className="text-base font-semibold">{label}</span>
    </label>
  )
}

/** Three sample tiles in a theme’s own colours: mastered, learning, not started. */
function ThemeSample({ swatch }: { swatch: Swatch }) {
  const tile = 'grid size-5 place-items-center rounded-[6px] text-xs leading-none'
  return (
    <span aria-hidden="true" lang="ja" className="flex gap-1 rounded-lg p-1 font-jp" style={{ background: swatch.page }}>
      <span className={tile} style={{ background: swatch.mastered, color: swatch.onMastered, boxShadow: `inset 0 0 0 1px ${swatch.edge}` }}>
        あ
      </span>
      <span
        className={tile}
        style={{ background: `linear-gradient(to top, ${swatch.fill} 60%, ${swatch.soft} 60%)`, color: swatch.ink }}
      >
        い
      </span>
      <span className={cn(tile, 'border border-dashed')} style={{ borderColor: swatch.muted, color: swatch.muted }}>
        う
      </span>
    </span>
  )
}

/** A row of sample tiles in the current theme, under the theme cards: picking a theme shows on tiles at once. */
const PREVIEW: [string, number][] = [
  ['あ', M], ['い', M], ['う', M], ['え', M], ['お', 3], ['か', M],
  ['き', M], ['く', 2], ['け', M], ['こ', 1], ['さ', 0], ['し', 0],
]
function ThemePreview() {
  return (
    <div aria-hidden="true" className="mt-1 grid grid-cols-6 justify-items-center gap-y-2 rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]">
      {PREVIEW.map(([text, level]) => (
        <ItemTile key={text} text={text} level={level} className="size-11 text-xl" />
      ))}
    </div>
  )
}

/** The ⓘ beside a group label: a bottom sheet that answers one question, then Close. */
function InfoSheet({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="relative -my-3 grid size-6 place-items-center rounded-full text-muted-foreground after:absolute after:-inset-2.5 hover:text-foreground"
        >
          <Info className="size-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false} className="gap-3 px-6 pt-6 pb-8">
        <SheetTitle>{title}</SheetTitle>
        <SheetDescription asChild>
          <div className="flex flex-col gap-2 text-base text-foreground">{children}</div>
        </SheetDescription>
        <SheetClose asChild>
          <Button variant="secondary" className="mt-3 h-13 w-full rounded-full text-base font-bold">
            Close
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}

/** A placement result as it reads on its row. */
function placementValue(settings: SettingsData, area: keyof SettingsData['placement']): string {
  return settings.placement[area] ?? 'Not checked yet'
}

/** `preview`: the preview build, which can fill in made-up practice history to show what a review looks like. */
export default function Settings({ preview = import.meta.env.VITE_PREVIEW === '1' }: { preview?: boolean }) {
  const navigate = useNavigate()
  const { progress, update } = useProgress()
  const { hash } = useLocation()
  const sound = progress.settings.sound !== false
  const setSound = (on: boolean) => update((p) => ({ ...p, settings: { ...p.settings, sound: on } }))
  // Arriving from the welcome’s "Choose where to start": straight to that group, its picked level focused.
  useEffect(() => {
    if (hash !== '#start') return
    const group = document.getElementById('start')
    group?.scrollIntoView?.({ block: 'start' })
    const radio = group?.querySelector<HTMLElement>('[role=radio][data-state=checked]') ?? group?.querySelector<HTMLElement>('[role=radio]')
    radio?.focus({ preventScroll: true })
  }, [hash])
  const [pending, setPending] = useState<{ progress: Progress; exportedAt: number | null } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const fileId = useId()
  const ids = useId()
  const { settings } = progress
  const mode = resolveTheme(settings.theme, prefersDark())
  const set = (patch: Partial<SettingsData>) => update((p) => ({ ...p, settings: { ...p.settings, ...patch } }))

  function backUp() {
    const blob = new Blob([exportBackup(progress)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `komichi-backup-${localDate()}.json`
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
      setPending({ progress: result.progress, exportedAt: result.exportedAt })
    } else {
      setError(REASONS[result.reason])
    }
  }

  function fillHistory() {
    update((p) => ({ ...p, items: previewHistory(course, Date.now()) }))
    setDone('Practice history filled in. Open Review to see a kanji become mastered.')
  }

  function showState(state: keyof typeof PREVIEW_STATES) {
    const { startLevel, items } = previewState(state, Date.now())
    update((p) => ({ ...p, items, settings: { ...p.settings, startLevel } }))
    navigate('/')
  }

  function replace() {
    if (!pending) return
    const restored = pending.progress
    const before = progress
    update(() => restored)
    setPending(null)
    // Restoring is undoable: the progress it replaced stays in reach for a few seconds.
    toast('Progress restored', { duration: 8000, action: { label: 'Undo', onClick: () => update(() => before) } })
  }

  const backupDate =
    pending?.exportedAt != null ? new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(pending.exportedAt) : null

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-8 px-4 pt-8 pb-12">
      <h1 className="-mb-2 text-3xl font-bold tracking-[-0.01em]">Settings</h1>
      <ProgressNotice />

      <Group label="Theme" labelId={`${ids}-theme`}>
        <RadioGroup
          aria-labelledby={`${ids}-theme`}
          value={settings.color}
          onValueChange={(v) => set({ color: v as ColorTheme })}
          className="grid grid-cols-3 gap-2"
        >
          {COLORS.map((c) => (
            <ChoiceCard
              key={c.value}
              id={`${ids}-color-${c.value}`}
              value={c.value}
              label={
                <span className="flex flex-col items-center">
                  <Ruby text={c.kanji} className="text-xl font-medium" />
                  {c.label}
                </span>
              }
            >
              <ThemeSample swatch={SWATCHES[c.value][mode]} />
            </ChoiceCard>
          ))}
        </RadioGroup>
        <ThemePreview />
      </Group>

      <Group label="Appearance" labelId={`${ids}-appearance`}>
        <RadioGroup
          aria-labelledby={`${ids}-appearance`}
          value={settings.theme}
          onValueChange={(v) => set({ theme: v as ThemeChoice })}
          className="grid grid-cols-3 gap-2"
        >
          {APPEARANCES.map((a) => (
            <ChoiceCard key={a.value} id={`${ids}-appearance-${a.value}`} value={a.value} label={a.label}>
              <a.icon className="size-6 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
            </ChoiceCard>
          ))}
        </RadioGroup>
      </Group>

      <Group label="Sound" labelId={`${ids}-sound`}>
        <RadioGroup aria-labelledby={`${ids}-sound`} value={sound ? 'on' : 'off'} onValueChange={(v) => setSound(v === 'on')} className="grid grid-cols-2 gap-2">
          <ChoiceCard id={`${ids}-sound-on`} value="on" label="On">
            <Volume2 className="size-6 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
          </ChoiceCard>
          <ChoiceCard id={`${ids}-sound-off`} value="off" label="Off">
            <VolumeX className="size-6 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
          </ChoiceCard>
        </RadioGroup>
      </Group>

      <Group
        label="Where lessons start"
        labelId={`${ids}-start`}
        id="start"
        info={
          <InfoSheet label="About where lessons start" title="Where do lessons start?">
            {STARTS.map((s) => (
              <p key={s.value}>
                <span className="font-semibold">{s.value === 'kana' ? 'Kana' : `${s.label} kanji`}</span>: {s.hint}
              </p>
            ))}
            <p className="text-muted-foreground">Anything you’ve already learned stays learned.</p>
          </InfoSheet>
        }
      >
        <RadioGroup
          aria-labelledby={`${ids}-start`}
          value={settings.startLevel ?? (Object.keys(progress.items).length ? 'N5' : '')}
          onValueChange={(v) => set({ startLevel: v as StartLevel })}
          className="grid grid-cols-3 gap-2"
        >
          {STARTS.map((s) => (
            <ChoiceCard key={s.value} id={`${ids}-start-${s.value}`} value={s.value} label={s.label}>
              <span aria-hidden="true" lang="ja" className="font-jp text-2xl font-medium">
                {s.sample}
              </span>
            </ChoiceCard>
          ))}
        </RadioGroup>
      </Group>

      <Group label="Find your level" labelId={`${ids}-level`}>
        <RowCard>
          <LinkRow to="/placement" label="Kana and kanji" value={placementValue(settings, 'kana')} />
          <LinkRow to="/placement/verbs" label="Verb forms" value={placementValue(settings, 'verbs')} />
          <LinkRow to="/placement/grammar" label="Grammar" value={placementValue(settings, 'grammar')} />
        </RowCard>
      </Group>

      <Group label="Your progress" labelId={`${ids}-progress`} extra="On this device only">
        <RowCard>
          <ActionRow label="Back up progress" icon={<Download className="size-4" aria-hidden="true" />} onClick={backUp} />
          <LabelRow
            label="Restore from a file"
            htmlFor={fileId}
            icon={<Upload className="size-4" aria-hidden="true" />}
            input={
              <input ref={fileRef} id={fileId} type="file" accept="application/json,.json" className="peer sr-only" onChange={chooseFile} />
            }
          />
          {preview && <ActionRow label="Fill in practice history" icon={<span />} onClick={fillHistory} />}
          {/* Preview only: the first visit’s welcome again, to try onboarding without clearing progress. */}
          {preview && <ActionRow label="Show the welcome again" icon={<span />} onClick={() => navigate('/welcome')} />}
          {/* Preview only: Today's states for the bet 1 check. Each replaces the progress. */}
          {preview &&
            (Object.keys(PREVIEW_STATES) as (keyof typeof PREVIEW_STATES)[]).map((s) => (
              <ActionRow key={s} label={`Today: ${s}`} icon={<span />} onClick={() => showState(s)} />
            ))}
        </RowCard>
        <p role="status" className="px-1 text-base empty:hidden">
          {/* A new message rises in, so it’s seen to arrive rather than being there all along. */}
          {done && (
            <span key={done} className="block animate-rise-sm">
              {done}
            </span>
          )}
        </p>
        {error && (
          <p key={error} role="alert" className="animate-rise-sm px-1 text-base font-semibold text-incorrect">
            {error}
          </p>
        )}
      </Group>

      {/* About leaves the top bar with the dock; it stays one tap from Settings, with the data credits. */}
      <Group label="Komichi" labelId={`${ids}-about`}>
        <RowCard>
          <LinkRow to="/about" label="About and credits" />
        </RowCard>
      </Group>

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent side="bottom" className="gap-4">
          <AlertDialogTitle className="text-2xl font-bold">Replace your progress with this backup?</AlertDialogTitle>
          <dl className="grid grid-cols-2 gap-4 text-base">
            <div>
              <dt className="text-muted-foreground">This device</dt>
              <dd className="font-semibold tabular-nums">{learnedCount(progress)} learned</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{backupDate ? `Backup, ${backupDate}` : 'Backup'}</dt>
              <dd className="font-semibold tabular-nums">{pending ? learnedCount(pending.progress) : 0} learned</dd>
            </div>
          </dl>
          <AlertDialogDescription className="text-base text-foreground">
            Your progress on this device will be replaced.
          </AlertDialogDescription>
          <div className="mt-2 grid gap-2">
            <AlertDialogAction className="h-13 w-full rounded-full text-base font-bold" onClick={replace}>
              Replace progress
            </AlertDialogAction>
            <AlertDialogCancel variant="secondary" className="h-13 w-full rounded-full text-base font-bold">
              Cancel
            </AlertDialogCancel>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
