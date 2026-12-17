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
  compose: "https://github.com/ryck/trmnl-x/blob/main/server/compose.yaml",
  image: "ghcr.io/ryck/trmnl-x-server",
} as const

/** Run the published image with your config mounted read-only. */
export const runCommand = `docker run -d -p 4322:4322 -v ./config.json:/home/node/.config/trmnl/config.json:ro ${site.image}`
