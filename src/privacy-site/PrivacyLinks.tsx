import { Kana } from './Kana'

const link =
  'inline-flex min-h-11 items-center rounded-sm px-1 text-base text-muted-foreground underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring'

/** The footer's links to the Privacy Policy's counting notice, in English and in Japanese. On every site page. */
export function PrivacyLinks() {
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <a href="/privacy/#counting" className={link}>
        About counting
      </a>
      <a href="/privacy/#gaibu-soshin" lang="ja" className={`${link} font-jp`}>
        <Kana>外[がい]部[ぶ]送[そう]信[しん]|について</Kana>
      </a>
    </div>
  )
}
