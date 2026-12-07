import { useState } from 'react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { BackLink } from '@/components/BackLink'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'

const COLOURS = [
  'background', 'foreground', 'card', 'secondary', 'muted', 'muted-foreground',
  'border', 'primary', 'primary-foreground', 'correct', 'incorrect',
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold tracking-[-0.01em]">{title}</h2>
      {children}
    </section>
  )
}

/** Every colour, the type scale and each shadcn component in its states. */
export default function DesignPreview() {
  const [level, setLevel] = useState('N5')
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-12 px-4 pt-1 pb-10 sm:px-6">
      <BackLink to="/" label="Today" className="-mb-10" />
      <h1 className="text-4xl leading-[1.05] font-bold tracking-[-0.02em]">Design</h1>

      <Section title="Colors">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {COLOURS.map((c) => (
            <li key={c} className="flex flex-col gap-2 text-base">
              <span className="h-16 rounded-xl border" style={{ background: `var(--${c})` }} />
              <code>{c}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <div className="flex flex-col gap-3">
          <p className="text-[56px] leading-[1.05] font-bold tracking-[-0.02em]">Display 56</p>
          <p className="text-4xl leading-[1.05] font-bold tracking-[-0.02em]">Title 40</p>
          <p className="text-2xl font-bold tracking-[-0.01em]">Heading 24</p>
          <p className="text-xl leading-[1.6] font-medium">Lead 18: learn first, then try.</p>
          <p>Body 16: a reading appears in its example word.</p>
          <p className="text-base text-muted-foreground">Small 14: 1 of 5 · N5</p>
          <p lang="ja" className="font-jp text-[80px] leading-none font-bold">
            買う
          </p>
          <p lang="ja" className="font-jp text-2xl font-medium">
            こつこつ、毎日少しずつ。
          </p>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Start</Button>
          <Button variant="secondary">Learn 5 more</Button>
          <Button variant="outline">Skip</Button>
          <Button variant="ghost">Not now</Button>
          <Button variant="destructive">Reset progress</Button>
          <Button disabled>Disabled</Button>
          <Button static>Static</Button>
        </div>
      </Section>

      <Section title="Cards, badges and progress">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>N5 kanji</CardTitle>
              <CardDescription>24 of 79 learned</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Progress value={30} aria-label="N5 kanji learned" />
              <div className="flex flex-wrap gap-2">
                <Badge>New</Badge>
                <Badge variant="secondary">N5</Badge>
                <Badge variant="outline">Review</Badge>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Answers</CardTitle>
              <CardDescription>Right and wrong are shown with an icon and words, not color alone.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-base font-semibold">
              <p className="text-foreground">✓ Correct: かう</p>
              <p className="text-incorrect">✗ Not quite: it's かう</p>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section title="Choices">
        <RadioGroup value={level} onValueChange={setLevel} className="flex flex-wrap gap-4">
          {['N5', 'N4', 'N3'].map((l) => (
            <div key={l} className="flex items-center gap-2">
              <RadioGroupItem id={`level-${l}`} value={l} />
              <Label htmlFor={`level-${l}`}>{l}</Label>
            </div>
          ))}
        </RadioGroup>
      </Section>

      <Section title="Messages">
        <Alert role="status">
          <AlertTitle>Progress can't be saved in this browser</AlertTitle>
          <AlertDescription>You can keep learning, but it won't be remembered after you close the tab.</AlertDescription>
        </Alert>
        <Separator />
        <div className="flex flex-wrap gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="secondary">Restore from a file</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Replace your current progress with this backup?</AlertDialogTitle>
                <AlertDialogDescription>Your current progress on this device will be replaced.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction>Replace progress</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button variant="secondary" onClick={() => toast('Progress backed up')}>
            Show a toast
          </Button>
        </div>
      </Section>
    </main>
  )
}
