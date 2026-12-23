/** The site's other addresses lead to its main one, keeping the path. */
export const MAIN = 'https://nobimichi.com'

/** The old addresses lead there for now (302) in the first week, so the site can go back to them; after that, for good (301), as the site's first address does (site/src/index.ts). */
export const MOVED = 302

export default {
  fetch(request: Request): Response {
    const { hostname, pathname, search } = new URL(request.url)
    return Response.redirect(MAIN + pathname + search, hostname === 'www.nobimichi.com' ? 301 : MOVED)
  },
}
