import handler, { createServerEntry } from "@tanstack/react-start/server-entry"

import { RENDER_404 } from "@/lib/render-404"

// The build writes only pages that answer 200, so for its one request for
// a missing address, the 404 page answers 200, to be written to 404.html.
// Vercel serves that file, with a 404 status, for any missing address. It
// is rendered at a missing address, not at a route of its own, so the page
// the browser picks up matches what the app renders there
export default createServerEntry({
  async fetch(request) {
    const response = await handler.fetch(request)
    if (response.status !== 404 || !request.headers.has(RENDER_404)) {
      return response
    }
    return new Response(response.body, {
      status: 200,
      headers: response.headers,
    })
  },
})
