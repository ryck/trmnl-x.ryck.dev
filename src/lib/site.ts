/** Canonical links and commands, so nothing drifts between pages. */
export const site = {
  name: "trmnl-x",
  /** Split for the wordmark: the tail takes the brand colour. */
  nameLead: "trmnl-",
  nameAccent: "x",
  url: "https://trmnl-x.ryck.dev",
  github: "https://github.com/ryck/trmnl-x",
  readme: "https://github.com/ryck/trmnl-x#readme",
  configExample:
    "https://github.com/ryck/trmnl-x/blob/main/config.example.json",
  changelog: "https://github.com/ryck/trmnl-x/blob/main/CHANGELOG.md",
  compose: "https://github.com/ryck/trmnl-x/blob/main/server/compose.yaml",
  image: "ghcr.io/ryck/trmnl-x-server",
} as const

/** The home page's own URL, with the slash, as browsers and the sitemap
 * write it: the canonical URL. `site.url` is the origin, for joining. */
export const homeUrl = `${site.url}/`

/** Run the published image with your config mounted read-only. */
export const runCommand = `docker run -d -p 4322:4322 -v ./config.json:/app/config.json:ro ${site.image}`
