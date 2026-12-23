// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/** A wrangler.jsonc without its comments. */
const config = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''))
const site = config('./wrangler.jsonc')
const redirect = config('./redirect/wrangler.jsonc')
const domains = (c: { routes: { pattern: string; custom_domain: boolean }[] }) => c.routes.filter((r) => r.custom_domain).map((r) => r.pattern)

it('gives every address one Worker: the site has nobimichi.com and its first address, the redirect the others', () => {
  expect(domains(site)).toEqual(['nobimichi.com', 'getkomichi.com'])
  expect(domains(redirect).sort()).toEqual(['getkomichi.app', 'www.getkomichi.app', 'www.getkomichi.com', 'www.nobimichi.com'])
})

// The Worker sees every page, so it can lead the first address to the new one. Pictures, fonts and scripts are served
// without it, on both: that costs nothing, and a page on nobimichi.com never waits for the Worker to load them.
it('runs the Worker first for the pages and the endpoints, never for the files the pages load', () => {
  expect(site.assets.run_worker_first).toEqual(['/', '/*', '!/assets/*', '!/fonts/*', '!/icons/*'])
})
