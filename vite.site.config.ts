import { fileURLToPath, URL } from 'node:url'
import { cp, mkdir, rename, rm, writeFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { thirdPartyLicences } from './licences.config.ts'

/**
 * The landing page on its own, for the Komichi site at the root of its domain (see site/).
 * The same page as /tinyjapanese/landing/ in the app's build; only its addresses differ.
 * It also builds the Credits page at /credits/, the same page the app shows at /tinyjapanese/credits.
 */

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const OUT = here('./dist-site')
/** The site's main address. getkomichi.app leads here (site/redirect). */
const ORIGIN = 'https://getkomichi.com'

/** The page's files name the app's base path; at the site's root that prefix goes. */
function rootPaths(): Plugin {
  const strip = (code: string) => code.replaceAll('/tinyjapanese/', '/')
  // The footer's About link opens the app's About page, and the app isn't on this site.
  const ABOUT = /<span><a href=\\"\/tinyjapanese\/about\\"[^>]*>About<\/a><\/span>/
  return {
    name: 'komichi-site-root-paths',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('/src/landing/') || !code.includes('/tinyjapanese/')) return null
      if (id.includes('template.html')) {
        if (!ABOUT.test(code)) this.error('The About link in the landing template has changed; update vite.site.config.ts.')
        code = code.replace(ABOUT, '')
      }
      return { code: strip(code), map: null }
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => strip(html).replace('</head>', `  <link rel="canonical" href="${ORIGIN}/" />\n  </head>`),
    },
  }
}

/**
 * Headers for the site's HTML pages (read by Cloudflare, not served as a file).
 * no-transform stops Cloudflare from changing the HTML on its way out, so a zone setting
 * such as Web Analytics' automatic setup can't add its script to the pages. Our own counter
 * (/api/count) is the only thing that counts visits. Only the pages get it: JS, CSS and fonts
 * keep Cloudflare's compression. The deploy checks the live pages (site/check-pages.sh).
 */
const HTML_CACHE = 'public, max-age=0, must-revalidate, no-transform'
const HEADERS = ['/', '/*/'].map((path) => `${path}\n  Cache-Control: ${HTML_CACHE}\n`).join('\n')

/** Puts the page at /, and brings only the public files it uses. */
function finish(): Plugin {
  return {
    name: 'komichi-site-finish',
    apply: 'build',
    async closeBundle() {
      await rename(`${OUT}/landing/index.html`, `${OUT}/index.html`)
      await rm(`${OUT}/landing`, { recursive: true })
      for (const dir of ['fonts', 'icons', 'landing/img']) {
        await mkdir(`${OUT}/${dir}`, { recursive: true })
        await cp(here(`./public/${dir}`), `${OUT}/${dir}`, { recursive: true })
      }
      await writeFile(`${OUT}/_headers`, HEADERS)
    },
  }
}

export default defineConfig({
  base: '/',
  publicDir: false,
  plugins: [rootPaths(), react(), tailwindcss(), thirdPartyLicences(OUT), finish()],
  define: { 'import.meta.env.VITE_SIGNUP_URL': JSON.stringify('/api/subscribe'), 'import.meta.env.VITE_LEVEL_URL': JSON.stringify('/api/level'), 'import.meta.env.VITE_COUNT_URL': JSON.stringify('/api/count') },
  build: {
    outDir: OUT,
    emptyOutDir: true,
    // The landing page, and the Credits and Privacy pages its footer links to (/credits/, /privacy/).
    rollupOptions: { input: { landing: here('./landing/index.html'), credits: here('./credits/index.html'), privacy: here('./privacy/index.html') } },
  },
  resolve: { alias: { '@': here('./src') } },
})
