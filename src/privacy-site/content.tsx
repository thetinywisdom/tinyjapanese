import type { ReactNode } from 'react'
import { CountOptOut } from '../credits-site/CountOptOut'
import { CONFIRM } from '../landing/confirm'
import { Kana, LeadKana } from './Kana'

/*
 * The Privacy Policy's words. The Writer owns them: change them here, nowhere else.
 *
 * The Writer's counter release v3 (artifact JNctrvEFcqL3qGNPrM6gb9, version 1796837931-e6db):
 * no accounts and no payments. {legal name} and the date wait for Brian's check.
 */

export const TITLE = 'Privacy Policy'
export const UPDATED = '{date it goes live}'
export const LEGAL_NAME = '{legal name}'

const a = 'text-primary underline underline-offset-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring rounded-sm'

export const SHORT: ReactNode = (
  <>
    The short version: You don’t need an account to learn, and Komichi doesn’t track you. Your progress stays on your device. We only get your email
    if you give it to us, and we use it to send you news about Komichi, including when it opens and when paid plans open. We count website visits and
    a few steps in the app as daily totals, and you can turn this off.
  </>
)

export type Section = { id?: string; title: ReactNode; lang?: string; body: ReactNode }

export const SECTIONS: Section[] = [
  {
    title: '1. Who we are',
    body: (
      <p>
        Komichi is run by {LEGAL_NAME}, a sole trader in Japan, who is responsible for the data described here. Contact: support@getkomichi.com. If
        you ask there, we’ll send our address and phone number without delay.
      </p>
    ),
  },
  {
    title: '2. Learning in the app',
    body: (
      <ul>
        <li>Your progress is saved in your browser, on your device. It never reaches us.</li>
        <li>A backup is a file you save and restore yourself. We never see it.</li>
        <li>
          You don’t need an account to learn, and there are no ads in the app. The app counts a few steps as daily totals. See{' '}
          <a className={a} href="#counting">
            About counting
          </a>
          .
        </li>
      </ul>
    ),
  },
  {
    title: '3. Joining the list',
    body: (
      <>
        <p>
          When you join the list, you give us your email, and we note which form on the page you used. If you finished the level check, we also get
          the level it found (one of 5). We send these to Kit (United States), the service that sends our emails. We use your email and level to send
          you news about Komichi, including when it opens and when paid plans open, and nothing else. We use the form only to see which part of the
          page people join from. {CONFIRM.privacy} Your email passes through our server on its way to Kit, but we don’t store it there.
        </p>
        <p>Every email has a one-click unsubscribe link. We keep your email until you unsubscribe or ask us to delete it.</p>
      </>
    ),
  },
  {
    title: '4. Visiting getkomichi.com',
    body: (
      <ul>
        <li>
          The site runs on Cloudflare (Cloudflare, Inc., United States). Like any website, Cloudflare logs technical details of each visit: your IP
          address, the page address and the time. Cloudflare keeps these logs for its standard period. We use them only to fix problems and stop
          abuse.
        </li>
        <li>To stop the sign-up form being flooded, it limits how often one visitor can send it. We don’t store anything for this.</li>
        <li>Your browser remembers up to two settings: light or dark mode, and whether you’ve asked us not to count your visits.</li>
        <li>
          We don’t set cookies. We count visits with our own code. See{' '}
          <a className={a} href="#counting">
            About counting
          </a>
          . We don’t use ads, or outside fonts or scripts.
        </li>
      </ul>
    ),
  },
  {
    id: 'counting',
    title: '5. About counting',
    body: (
      <>
        <p>
          <strong>What we count.</strong> Daily totals, from the website and the app:
        </p>
        <ul>
          <li>
            On getkomichi.com: the page viewed, the name of the site you came from (not the full address), and whether a sign-up was started or
            finished.
          </li>
          <li>
            In the app: that it was opened that day; that a level check was finished, and which of the three; that a lesson was finished, with its
            area (kana, kanji, verb forms or grammar) and its level; that you came back 2, 7 or 30 days after your first day.
          </li>
          <li>
            If your device is set to a time zone in Europe or the UK, the app doesn’t keep the date of your first day and doesn’t send the 2, 7 and
            30-day counts. It works this out from your device’s time zone setting. Nothing is sent to find out where you are.
          </li>
        </ul>
        <p>
          <strong>What’s sent.</strong> Each count sends only what it counts and the day. It has no ID and no cookie. Like any request on the
          internet, it reaches our server with your IP address and browser type. Our counter doesn’t keep them: it adds 1 to that day’s total. The
          request also shows up in Cloudflare’s visit logs (section 4).
        </p>
        <p>
          <strong>What stays on your device.</strong>
        </p>
        <ul>
          <li>
            In the app, the date of your first day, so the app can tell when it’s been 2, 7 or 30 days. It never sends that date. The app deletes it
            once the 30-day count is sent.
          </li>
          <li>
            In the app, the date it last counted “opened that day”, so it counts once a day. It’s deleted when you turn counting off, and it isn’t
            kept on devices set to a time zone in Europe or the UK.
          </li>
          <li>
            In the app, whether “Count my lesson steps” is on. On the website, whether you’ve asked us not to count your visits. These stay until you
            change them or clear your browser data.
          </li>
        </ul>
        <p>None of these is a cookie.</p>
        <p>
          <strong>Where it goes, and for how long.</strong> Our server runs on Cloudflare (Cloudflare, Inc., United States), which hosts it for us. We
          keep only the daily totals, for 12 months, then delete them.
        </p>
        <p>
          <strong>Why.</strong> To see which pages people read, and what helps people learn and what to improve. We look only at totals. We never link
          counts to your email or your progress.
        </p>
        <p>
          <strong>What we never count.</strong> Your answers, what you type, which items you know, or anything that points to you or your device.
        </p>
        <p>
          <strong>How to turn it off.</strong> Any of these:
        </p>
        <ul>
          <li>
            On this website:
            <CountOptOut />
          </li>
          <li>In the app: turn off “Count my lesson steps” in Settings.</li>
          <li>In your browser: Global Privacy Control. If it’s on, we count nothing, on the website or in the app.</li>
        </ul>
        <p>
          Turning it off stops all counts. In the app, it also deletes these dates from your device. Everything in Komichi works the same either way.
        </p>
        <p>
          Your first visit is counted before you can turn it off, unless your browser sends Global Privacy Control. The app starts counting the first
          time you open it, under the same rule.
        </p>
        <p>
          The same notice in Japanese:{' '}
          <a className="rounded-sm font-jp text-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring" href="#gaibu-soshin" lang="ja">
            <LeadKana kanji="外部送信" reading="がいぶそうしん" rest="について" rt={12} />
          </a>
        </p>
      </>
    ),
  },
  {
    title: '6. Reporting a mistake',
    body: (
      <p>
        “Report a mistake” opens a Google Form. Anything you write there goes to us through Google (Google LLC, United States), and{' '}
        <a className={a} href="https://policies.google.com/privacy">
          Google’s privacy policy
        </a>{' '}
        applies. Only add personal details if you want us to reply.
      </p>
    ),
  },
  { title: '7. What we never do', body: <p>We don’t sell your data, show ads or track you across other sites.</p> },
  {
    title: '8. Where your data goes',
    body: <p>Kit, Cloudflare and Google are based in the United States. Your data may be handled there, under each company’s own safeguards.</p>,
  },
  {
    title: '9. Why we can use it',
    body: (
      <ul>
        <li>
          Your email, the form you used and, if you finished the level check, your level, for the list: you asked to join, and you can unsubscribe at
          any time.
        </li>
        <li>Visit logs: to keep the site working and safe.</li>
        <li>Visit and lesson counts: to see what helps people learn and what to improve.</li>
      </ul>
    ),
  },
  {
    title: '10. Your choices',
    body: (
      <>
        <p>
          You can ask us what we hold about you, ask us to correct it or delete it, or unsubscribe at any time. Write to support@getkomichi.com and
          we’ll answer within 30 days. You can also complain to the data protection authority where you live.
        </p>
        <p>
          To stop counting, see “How to turn it off” in{' '}
          <a className={a} href="#counting">
            About counting
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: '11. Children',
    body: (
      <p>
        Komichi isn’t made for children under 13, and we don’t knowingly collect their data. If you think a child has given us their email, write to
        us and we’ll delete it.
      </p>
    ),
  },
  {
    title: '12. Changes',
    body: (
      <p>When we change this policy, we’ll update the date at the top. If a change affects how we use your email, we’ll tell you by email first.</p>
    ),
  },
  {
    id: 'gaibu-soshin',
    lang: 'ja',
    title: <Kana>外[がい]部[ぶ]送[そう]信[しん]|について</Kana>,
    body: (
      <>
        <p>
          <Kana>
            Komichiは、|アプリと|ウェブサイトの|使[つか]われ|方[かた]を|数[かぞ]える|ために、|お使[つか]いの|端[たん]末[まつ]から|次[つぎ]の|情[じょう]報[ほう]を|Komichiの|サーバーへ|送[そう]信[しん]して|います。
          </Kana>
        </p>
        <h3>
          <Kana>1. |送[そう]信[しん]される|情[じょう]報[ほう]</Kana>
        </h3>
        <p>アプリ：</p>
        <ul>
          <li>
            <Kana>その|日[ひ]に|アプリを|開[ひら]いた|こと</Kana>
          </li>
          <li>
            <Kana>レベルチェックを|終[お]えた|ことと、|どの|レベルチェックか</Kana>
          </li>
          <li>
            <Kana>
              レッスンを|終[お]えた|ことと、|その|分[ぶん]野[や]（かな、|漢[かん]字[じ]、|動[どう]詞[し]の|形[かたち]、|文[ぶん]法[ぽう]）と|レベル
            </Kana>
          </li>
          <li>
            <Kana>
              最[さい]初[しょ]に|使[つか]った|日[ひ]から|2日[ふつか]後[ご]、|7日[なのか]後[ご]、|30日[さんじゅうにち]後[ご]に、|また|アプリを|使[つか]った|こと
            </Kana>
          </li>
          <li>
            <Kana>その|日[ひ]の|日[ひ]付[づけ]</Kana>
          </li>
        </ul>
        <p>ウェブサイト：</p>
        <ul>
          <li>
            <Kana>見[み]た|ページ</Kana>
          </li>
          <li>
            <Kana>どの|サイトから|来[き]たか|（サイトの|名[な]前[まえ]）</Kana>
          </li>
          <li>
            <Kana>登[とう]録[ろく]を|始[はじ]めたか、|終[お]えたか</Kana>
          </li>
          <li>
            <Kana>その|日[ひ]の|日[ひ]付[づけ]</Kana>
          </li>
        </ul>
        <p>
          <Kana>
            お名[な]前[まえ]、|メールアドレス、|問[もん]題[だい]への|答[こた]えなど、|あなたが|誰[だれ]か|わかる|情[じょう]報[ほう]は|送[そう]信[しん]しません。
          </Kana>
        </p>
        <h3>
          <Kana>2. |送[そう]信[しん]先[さき]と、|情[じょう]報[ほう]を|取[と]り|扱[あつか]う|者[もの]</Kana>
        </h3>
        <p>
          <Kana>送[そう]信[しん]先[さき]：|Komichiの|サーバー</Kana>
        </p>
        <p>
          <Kana>情[じょう]報[ほう]を|取[と]り|扱[あつか]う|者[もの]：</Kana>
          <span lang="en">{LEGAL_NAME}</span>
          <Kana>（Komichi）、|Komichiの|運[うん]営[えい]者[しゃ]</Kana>
        </p>
        <p>
          <Kana>このサーバーは、|Cloudflare, Inc.|（米[べい]国[こく]）の|サービス|上[じょう]で|動[うご]いて|います。</Kana>
        </p>
        <h3>
          <Kana>3. |利[り]用[よう]目[もく]的[てき]</Kana>
        </h3>
        <p>
          <Kana>
            1日[いちにち]ごとの|合[ごう]計[けい]を|数[かぞ]えて、|どの|ページが|読[よ]まれて|いるか、|何[なに]が|学[がく]習[しゅう]の|役[やく]に|立[た]って|いるか、|何[なに]を|良[よ]く|するべきかを|知[し]る|ために|使[つか]います。
          </Kana>
        </p>
        <h3>
          <Kana>4. |送[そう]信[しん]の|停[てい]止[し]</Kana>
        </h3>
        <p>
          <Kana>送[そう]信[しん]は|いつでも|止[と]められます。</Kana>
        </p>
        <ul>
          <li>
            <Kana>
              アプリ：|設[せっ]定[てい]の|「Count my lesson steps」|（レッスンの|進[すす]み|具[ぐ]合[あい]を|数[かぞ]える）を|オフに|してください。
            </Kana>
          </li>
          <li>
            <Kana>
              ウェブサイト：|どの|ページでも、|一[いち]番[ばん]下[した]に|ある|「Don’t count my
              visits」|（訪[ほう]問[もん]を|数[かぞ]えない）を|押[お]して|ください。
            </Kana>
          </li>
          <li>
            <Kana>
              お使[つか]いの|ブラウザが|Global |Privacy |Control（GPC）を|送[おく]って|いる|場[ば]合[あい]は、|何[なに]も|送[そう]信[しん]しません。
            </Kana>
          </li>
        </ul>
        <p>
          <Kana>
            止[と]めると、|情[じょう]報[ほう]の|利[り]用[よう]だけでなく、|送[そう]信[しん]そのものが|止[と]まります。|止[と]めた|あとも、|Komichiの|機[き]能[のう]は|すべて|これまでどおり|お使[つか]い|いただけます。
          </Kana>
        </p>
      </>
    ),
  },
]
