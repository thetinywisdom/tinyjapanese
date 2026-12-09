import { BackLink } from '@/components/BackLink'
import { Group, LinkRow, RowCard } from '@/components/GroupedList'
import { Ruby } from '@/components/learn/Ruby'

export default function About() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-8 px-4 pt-1 pb-12 sm:px-6">
      <div className="grid gap-2">
        <BackLink to="/settings" label="Settings" />
        <h1 className="text-3xl font-bold tracking-[-0.01em]">About</h1>
        <p className="text-base text-muted-foreground">
          Komichi is an app for learning Japanese at your own pace, from your first kana to N1 kanji, words and grammar. There’s no account: your progress stays on
          this device.
        </p>
        <p className="text-base text-muted-foreground">
          Its name is <Ruby text={[['小', 'こ'], ['道', 'みち']]} className="text-xl text-foreground" />, a little path.
        </p>
      </div>
      <Group label="Credits" labelId="credits">
        <RowCard>
          <LinkRow to="/credits" label="Sources and licences" />
        </RowCard>
        <p className="px-1 pt-1 text-xs text-muted-foreground">The open data, fonts and software Komichi is built on, with their licences.</p>
      </Group>
    </main>
  )
}
