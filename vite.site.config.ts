import { fileURLToPath, URL } from 'node:url'
import { copyFile, cp, mkdir } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { thirdPartyLicences } from './licences.config.ts'
import { previewSignup } from './site/preview-signup.ts'
import { fillPage } from './src/site/shell.ts'

/**
 * The Komichi site: the landing page at /, and /privacy/ and /credits/. The pages are in src/site/, and site/ has
 * the Cloudflare side.
 */

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const OUT = here('./dist-site')

/** Fills in what the pages share: the head, the logo and the footer. */
function pages(): Plugin {
  return {
    name: 'komichi-site-pages',
    transformIndexHtml: { order: 'pre', handler: (html, { path }) => fillPage(html, path.replace(/index\.html$/, '')) },
  }
}

/** Brings the icons and the image for shared links, at their fixed addresses, and the licenses of the two fonts. A file that's missing stops the build. */
function publicFiles(): Plugin {
  return {
    name: 'komichi-site-public-files',
    apply: 'build',
    async closeBundle() {
      await cp(here('./public/icons'), `${OUT}/icons`, { recursive: true })
      // Posts from before December 19, 2026 point to the first address. A new picture needs a new name, or sites keep showing the old one.
      for (const name of ['link-preview.png', 'link-preview-2.png']) await copyFile(here('./src/site/link-preview-2.png'), `${OUT}/${name}`)
      await mkdir(`${OUT}/fonts`, { recursive: true })
      for (const file of ['OFL.txt', 'OFL-Allo.txt']) await copyFile(here(`./public/fonts/${file}`), `${OUT}/fonts/${file}`)
    },
  }
}

export default defineConfig({
  root: here('./src/site'),
  base: '/',
  publicDir: false,
  plugins: [pages(), react(), thirdPartyLicences(OUT), publicFiles(), previewSignup()],
  build: {
    outDir: OUT,
    emptyOutDir: true,
    rollupOptions: { input: { home: here('./src/site/index.html'), privacy: here('./src/site/privacy/index.html'), credits: here('./src/site/credits/index.html') } },
  },
})
