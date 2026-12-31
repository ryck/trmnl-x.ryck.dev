/** Sent by the build when it renders the 404 page, so the server answers
 * 200 for it: see src/server.ts and `pages` in vite.config.ts. Its own
 * module, so the Vite config can import it without the server. */
export const RENDER_404 = "x-render-404"
