/** The Komichi site's other addresses lead to its main one, keeping the path. */
export const MAIN = 'https://getkomichi.com'

export default {
  fetch(request: Request): Response {
    const { pathname, search } = new URL(request.url)
    return Response.redirect(MAIN + pathname + search, 301)
  },
}
