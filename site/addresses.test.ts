// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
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

// How Cloudflare reads the rules of run_worker_first: "*" stands for any text, even none, so "/*" covers "/" too.
const covers = (rule: string, path: string) => new RegExp(`^${rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}$`).test(path)
const runsFirst = (rules: string[], path: string) =>
  rules.some((r) => !r.startsWith('!') && covers(r, path)) && !rules.some((r) => r.startsWith('!') && covers(r.slice(1), path))

// The Worker sees every page, so it can lead the first address to the new one. Pictures, fonts and scripts are served
// without it, on both: that costs nothing, and a page on nobimichi.com never waits for the Worker to load them.
it('runs the Worker first for the pages and the endpoints, never for the files the pages load', () => {
  const rules: string[] = site.assets.run_worker_first
  for (const path of ['/', '/privacy/', '/credits/', '/api/subscribe', '/api/phone', '/api/feedback']) expect(runsFirst(rules, path), path).toBe(true)
  for (const path of ['/assets/index.js', '/fonts/allo.woff2', '/icons/favicon.svg']) expect(runsFirst(rules, path), path).toBe(false)
})

// An address the site doesn't have gets the site's 404.html with the status 404, never the home page. The redirect Worker has no files.
it('answers an unknown address with the not-found page, which the site build makes', () => {
  expect(site.assets.not_found_handling).toBe('404-page')
  // Without the page, Cloudflare would answer with an empty 404.
  expect(existsSync(new URL('../src/site/404.html', import.meta.url))).toBe(true)
  expect(readFileSync(new URL('../vite.site.config.ts', import.meta.url), 'utf8')).toContain("here('./src/site/404.html')")
})

// wrangler refuses to deploy a rule that another rule of the same kind already covers (Dec 24: "'/': rule '/*' makes it
// redundant"). The redirect Worker has no files, so it has no such rules.
it('has no rule in run_worker_first that another one already covers, which wrangler refuses', () => {
  const rules: string[] = site.assets.run_worker_first
  const kind = (r: string) => r.startsWith('!')
  const bare = (r: string) => r.replace(/^!/, '')
  const covered = rules.filter((r) => rules.some((o) => o !== r && kind(o) === kind(r) && covers(bare(o), bare(r))))
  expect(covered).toEqual([])
  expect(redirect.assets).toBeUndefined()
})

// The feedback form's mail: only from feedback@nobimichi.com, and the inbox's address is a secret, never here.
it('sends feedback only from its own address, with no inbox address in this file, and limits it', () => {
  expect(site.send_email).toEqual([{ name: 'FEEDBACK_MAIL', allowed_sender_addresses: ['feedback@nobimichi.com'] }])
  const text = readFileSync(new URL('./wrangler.jsonc', import.meta.url), 'utf8')
  expect(text.match(/[^\s"@]+@[^\s"@]+/g)).toEqual(['feedback@nobimichi.com'])
  const limits = Object.fromEntries(site.ratelimits.map((r: { name: string; simple: unknown }) => [r.name, r.simple]))
  expect(limits.FEEDBACK_LIMIT).toEqual({ limit: 3, period: 60 })
  expect(limits.FEEDBACK_ALL_LIMIT).toEqual({ limit: 30, period: 60 })
  expect(new Set(site.ratelimits.map((r: { namespace_id: string }) => r.namespace_id)).size).toBe(site.ratelimits.length)
})
