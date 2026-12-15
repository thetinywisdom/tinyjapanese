import { logo } from './logo-html.ts'

const ORIGIN = 'https://getkomichi.com'

const head = (path: string) => `<meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#aee0ff" />
    <link rel="canonical" href="${ORIGIN}${path}" />
    <link rel="icon" href="/icons/icon-192.png" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <link rel="preload" href="${path === '/' ? '' : '../'}../../public/fonts/allo-variable-friendly.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/site.css" />`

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
    .replace('<!--head-->', () => head(path))
    .replace(/<body[^>]*>/, (body) => `${body}\n    <div class="bar"></div>`)
    .replace('<!--home-->', () => `<a class="homelink" href="/" aria-label="Komichi home page">${logo(20)}</a>`)
    .replace('<!--foot-->', () => foot(path))
    // Cloudflare hides email addresses behind a script of its own, unless the page asks it not to.
    .replace(/<a href="mailto:[^"]+">[^<]+<\/a>/g, (link) => `<!--email_off-->${link}<!--/email_off-->`)
}
