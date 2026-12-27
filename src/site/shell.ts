import { logo } from './logo-html.ts'
import { PRIVACY_UPDATED, TERMS_START } from './dates.ts'

const ORIGIN = 'https://nobimichi.com'

/** The page Cloudflare shows at any address the site doesn't have. It has no address of its own. */
const NOT_FOUND = '/404.html'

const head = (path: string) => `<meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#aee0ff" />
${path === NOT_FOUND ? '' : `    <link rel="canonical" href="${ORIGIN}${path}" />\n`}    <link rel="icon" href="/icons/icon-192.png" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <link rel="preload" href="${'../'.repeat(path.replace(/[^/]*$/, '').split('/').filter(Boolean).length)}../../public/fonts/allo-variable-friendly.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/site.css" />`

/** What the preview of a shared link says about its image. */
const PREVIEW_ALT = 'The Nobimichi logo: four tiles with の, び, み and ち, next to the name Nobimichi. Under it: Japanese is hard. This makes it easier.'

/** The preview of a shared link to the home page, in messages and on social sites. Its words are the page's own title and description. */
const preview = (html: string) => {
  const title = /<title>([^<]+)<\/title>/.exec(html)![1]
  const description = /<meta name="description" content="([^"]+)"/.exec(html)![1]
  return `
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Nobimichi" />
    <meta property="og:url" content="${ORIGIN}/" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${ORIGIN}/link-preview-2.png" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${PREVIEW_ALT}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image:alt" content="${PREVIEW_ALT}" />`
}

/** The Indonesian pages (only the Terms so far) are under /id/. Their footer is in Indonesian, says which pages are in English, and leads to the Indonesian Terms. */
const indonesian = (path: string) => path.startsWith('/id/')

const foot = (path: string) => {
  const link = (to: string, name: string) => `<a href="${to}"${to === path ? ' aria-current="page"' : ''}>${name}</a>`
  const english = (to: string, name: string) => `<a href="${to}" hreflang="en">${name}</a>`
  const links = indonesian(path)
    ? [english('/privacy/', 'Privasi (bahasa Inggris)'), link('/id/terms/', 'Ketentuan penggunaan'), english('/support/', 'Bantuan (bahasa Inggris)'), english('/credits/', 'Sumber (bahasa Inggris)')]
    : [link('/privacy/', 'Privacy'), link('/terms/', 'Terms of use'), link('/support/', 'Support'), link('/credits/', 'Credits')]
  return `<footer class="foot">
      ${links.join('\n      ')}
    </footer>`
}

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
}

/**
 * The start date of the Terms, written out as on the Privacy page ("December 30, 2026"), or in Indonesian ("30 Desember 2026").
 * A release stops while the date is empty or isn't a real day; a preview on this Mac shows a plain gap instead.
 */
export function termsStart(date: string, mode: 'release' | 'preview', lang: 'en' | 'id' = 'en'): string {
  return writtenDate(date, mode, lang, '[start date]', 'The Terms of use have no start date yet: fill in TERMS_START in src/site/dates.ts')
}

function writtenDate(date: string, mode: 'release' | 'preview', lang: 'en' | 'id', gap: string, missing: string): string {
  if (!date && mode === 'preview') return gap
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const day = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  if (!m || !day || day.getUTCMonth() !== +m[2] - 1 || day.getUTCDate() !== +m[3])
    throw new Error(`${missing} (now "${date}")`)
  const month = MONTHS[lang][day.getUTCMonth()]
  return lang === 'id' ? `${day.getUTCDate()} ${month} ${day.getUTCFullYear()}` : `${month} ${day.getUTCDate()}, ${day.getUTCFullYear()}`
}

/** Fills in what the pages share. Privacy, Terms and Credits are plain HTML, with no JavaScript. */
export function fillPage(
  html: string,
  path: string,
  { release = false, start = TERMS_START, updated = PRIVACY_UPDATED }: { release?: boolean; start?: string; updated?: string } = {},
): string {
  const mode = release ? 'release' : 'preview'
  return html
    .replace('<!--privacy-updated-->', () => writtenDate(updated, mode, 'en', '[date]', 'The Privacy page has no date yet: fill in PRIVACY_UPDATED in src/site/dates.ts'))
    .replace('<!--terms-start-->', () => termsStart(start, mode, indonesian(path) ? 'id' : 'en'))
    .replace('<!--head-->', () => head(path) + (path === '/' ? preview(html) : ''))
    .replace(/<body[^>]*>/, (body) => `${body}\n    <div class="bar"></div>`)
    .replace('<!--home-->', () => `<a class="homelink" href="/" aria-label="Nobimichi home page">${logo(17.6)}</a>`)
    .replace('<!--foot-->', () => foot(path))
    // Cloudflare hides email addresses behind a script of its own, unless the page asks it not to.
    .replace(/<a href="mailto:[^"]+">[^<]+<\/a>/g, (link) => `<!--email_off-->${link}<!--/email_off-->`)
}
