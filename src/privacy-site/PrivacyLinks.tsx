import { LeadKana } from './Kana'

const link =
  'inline-flex min-h-11 items-center rounded-sm px-1 text-base text-muted-foreground underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring'

/** The footer's links to the Privacy Policy's counting notice, in English and in Japanese. On every site page. */
export function PrivacyLinks() {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3">
      <a href="/privacy/#counting" className={link}>
        About counting
      </a>
      <a
        href="/privacy/#gaibu-soshin"
        lang="ja"
        className="inline-flex min-h-11 items-center rounded-sm px-1 font-jp text-xl text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <LeadKana kanji="外部送信" reading="がいぶそうしん" rest="について" rt={14} />
      </a>
    </div>
  )
}
