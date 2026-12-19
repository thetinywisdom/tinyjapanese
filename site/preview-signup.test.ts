// @vitest-environment node
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { pretendSignup } from './preview-signup'

let server: Server
let url: string

beforeEach(async () => {
  server = createServer((req, res) => void pretendSignup(req, res, 0))
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready))
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`
})
afterEach(() => server.close())

const post = async (body: unknown, path = '/subscribe') => {
  const res = await fetch(url + path, { method: 'POST', body: JSON.stringify(body) })
  return [res.status, await res.json()]
}

describe('the pretend sign-up for trying the page out', () => {
  it('says ok and sends nothing on', async () => {
    expect(await post({ email: 'name@example.com', website: '' })).toEqual([200, { ok: true, pass: 'pretend' }])
  })
  it('fails for an email that starts with fail@', async () => {
    expect(await post({ email: 'fail@example.com', website: '' })).toEqual([502, { ok: false }])
  })
  it('refuses what the real endpoint refuses', async () => {
    expect(await post({ email: 'name' })).toEqual([400, { ok: false }])
    expect(await post({ email: 'name@example.com', phone: 'windows', pass: 'pretend' }, '/phone')).toEqual([400, { ok: false }])
  })
  it('takes the answer about the phone', async () => {
    expect(await post({ email: 'name@example.com', phone: 'android', pass: 'pretend' }, '/phone')).toEqual([200, { ok: true }])
  })
})
