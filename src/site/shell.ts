import { logo } from './logo-html.ts'

const ORIGIN = 'https://nobimichi.com'

const head = (path: string) => `<meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#aee0ff" />
    <link rel="canonical" href="${ORIGIN}${path}" />
    <link rel="icon" href="/icons/icon-192.png" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <link rel="preload" href="${path === '/' ? '' : '../'}../../public/fonts/allo-variable-friendly.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/site.css" />`

/** What the preview of a shared link says about its image. */
const PREVIEW_ALT = 'Learn Japanese at your level. An app for learning Japanese. Next to the words, a phone shows Nobimichi’s Learn screen, with Katakana, Kanji, Words and Verb forms.'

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

const foot = (path: string) => {
  const link = (to: string, name: string) => `<a href="${to}"${to === path ? ' aria-current="page"' : ''}>${name}</a>`
  return `<footer class="foot">
      ${link('/privacy/', 'Privacy')}
      ${link('/credits/', 'Credits')}
    </footer>`
}

/** Fills in what the pages share. Privacy and Credits are plain HTML, with no JavaScript. */
export function fillPage(html: string, path: string): string {
  return html
    .replace('<!--head-->', () => head(path) + (path === '/' ? preview(html) : ''))
    .replace(/<body[^>]*>/, (body) => `${body}\n    <div class="bar"></div>`)
    .replace('<!--home-->', () => `<a class="homelink" href="/" aria-label="Nobimichi home page">${logo(17.6)}</a>`)
    .replace('<!--foot-->', () => foot(path))
    // Cloudflare hides email addresses behind a script of its own, unless the page asks it not to.
    .replace(/<a href="mailto:[^"]+">[^<]+<\/a>/g, (link) => `<!--email_off-->${link}<!--/email_off-->`)
}
