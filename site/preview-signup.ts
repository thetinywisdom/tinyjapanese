import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { parsePhone, parseSignup } from './src/index.ts'

/**
 * A pretend POST /api/subscribe and POST /api/phone, so the page can be tried on a computer without reaching the real
 * list. It never contacts Kit. An email that starts with fail@ shows what people see when a sign-up doesn't go through.
 */
export async function pretendSignup(req: IncomingMessage, res: ServerResponse, wait = 900) {
  let raw = ''
  for await (const chunk of req) raw += chunk
  // Vite takes the part it was given off the address.
  const aboutPhone = (req as { originalUrl?: string }).originalUrl?.endsWith('/phone') ?? req.url?.endsWith('/phone')
  const sent = aboutPhone ? parsePhone(raw) : parseSignup(raw)
  await new Promise((done) => setTimeout(done, wait))
  const ok = sent !== null && !sent.email.startsWith('fail@')
  res.statusCode = ok ? 200 : sent ? 502 : 400
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify(ok && !aboutPhone ? { ok, pass: 'pretend' } : { ok }))
}

/** Only `vite` and `vite preview` use this. Nothing of it is in the build. */
export function previewSignup(): Plugin {
  const handle = (req: IncomingMessage, res: ServerResponse) => void pretendSignup(req, res)
  return {
    name: 'komichi-site-preview-signup',
    configureServer: (server) => void server.middlewares.use('/api/subscribe', handle).use('/api/phone', handle),
    configurePreviewServer: (server) => void server.middlewares.use('/api/subscribe', handle).use('/api/phone', handle),
  }
}
