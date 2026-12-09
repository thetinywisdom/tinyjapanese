import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import license from 'rollup-plugin-license'
import type { Plugin } from 'vite'

/**
 * Writes third-party-licences.txt beside the build: every package bundled into it, with its licence text and any
 * NOTICE file, since minifying strips the notices their licences ask us to keep. The Credits page links to it.
 * The build stops if a package has no licence, or one that isn't open for commercial use (GPL, AGPL, non-commercial).
 */
const FORBIDDEN = /\b(A?GPL|LGPL|SSPL|BUSL|CC-BY-NC|NC-|NonCommercial|Commons-Clause)\b/i

/**
 * Packages that ship outside the JavaScript bundle, so the plugin can't see them: the stylesheets built into the CSS,
 * and the Workbox modules in the offline service worker. Listed by hand; kept to what the build actually ships.
 */
const ALSO_SHIPPED = ['tailwindcss', 'tw-animate-css', 'shadcn', 'workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies']

function alsoShipped() {
  return ALSO_SHIPPED.flatMap((name) => {
    const dir = join(process.cwd(), 'node_modules', name)
    if (!existsSync(dir)) return []
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f))
    if (!pkg.license || FORBIDDEN.test(pkg.license)) throw new Error(`${name} has no licence, or one Komichi can't use: ${pkg.license}`)
    const repository: string | undefined = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url
    return [{ name: name as string, version: pkg.version as string, license: pkg.license as string, author: undefined as string | undefined, repository, licenseText: file ? readFileSync(join(dir, file), 'utf8') : '', noticeText: undefined as string | undefined }]
  })
}

/** `outDir`: the build's output folder; the file goes at its root. */
export function thirdPartyLicences(outDir: string): Plugin {
  return license({
    thirdParty: {
      includePrivate: false,
      allow: {
        test: (dep) => !!dep.license && !FORBIDDEN.test(dep.license),
        failOnUnlicensed: true,
        failOnViolation: true,
      },
      output: {
        file: `${outDir}/third-party-licences.txt`,
        template(deps) {
          const head =
            'Komichi is built with these open-source packages. Each one’s licence and copyright notice follows.\n' +
            'Data sources and fonts are credited on the Credits page.\n'
          const seen = new Set(deps.map((d) => d.name))
          const all = [
            ...deps.map((d) => ({
              name: d.name,
              version: d.version,
              license: d.license,
              author: d.author?.text(),
              repository: typeof d.repository === 'string' ? d.repository : d.repository?.url,
              licenseText: d.licenseText,
              noticeText: d.noticeText,
            })),
            ...alsoShipped().filter((d) => !seen.has(d.name)),
          ]
          const sorted = all.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
          return (
            head +
            sorted
              .map((d) =>
                [
                  '\n' + '='.repeat(72),
                  `${d.name} ${d.version}`,
                  `Licence: ${d.license}`,
                  d.author ? `Author: ${d.author}` : '',
                  d.repository ? `Source: ${d.repository}` : '',
                  '',
                  (d.licenseText ?? '').trim(),
                  d.noticeText ? `\nNOTICE\n\n${d.noticeText.trim()}` : '',
                ]
                  .filter((l) => l !== '')
                  .join('\n'),
              )
              .join('\n')
          )
        },
      },
    },
  }) as Plugin
}
