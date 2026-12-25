/**
 * Renders the demo pages behind /preview into `public/preview/<moment>/` and
 * writes `src/data/preview.ts`, which lists them.
 *
 *   pnpm sync:preview
 *
 * It runs trmnl-x's own `render.mjs` (from ../trmnl-x, or TRMNL_X_DIR) in a
 * scratch copy with `scripts/preview-config.json`: invented people, public
 * places. Never a real config, and never trmnl-x's own `.cache/` or `out/`.
 *
 * Weather and air quality are fetched live once, through the proxy named by
 * TRMNL_API (or the `api` key of ../trmnl-x/config.json, the only key read),
 * then replayed at each moment, trimmed so the hourly row starts at that hour.
 * Buses and trains are made up here, relative to each moment, so the page
 * never shows a real stop or needs a Realtime Trains token. The demo config's
 * `api` is unreachable, so render.mjs falls back to these cached copies.
 * Holidays and icons come from their public APIs, as in trmnl-x.
 */
import { execFileSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, "..")
const TRMNL_X = resolve(process.env.TRMNL_X_DIR ?? join(ROOT, "../trmnl-x"))
const CONFIG = JSON.parse(
  readFileSync(join(HERE, "preview-config.json"), "utf8")
)
const OUT = join(ROOT, "public/preview")
const DATA = join(ROOT, "src/data/preview.ts")
const TZ = CONFIG.timezone

/**
 * The moments to render, each at its next occurrence. Battery and signal vary
 * so every header icon gets seen; one train is late and one cancelled.
 */
const MOMENTS = [
  {
    id: "morning",
    label: "Morning",
    time: "07:40",
    battery: 4.12,
    rssi: -52,
    buses: [
      ["9", "Aldwych", 40],
      ["23", "Westbourne Park", 190],
      ["9", "Aldwych", 420],
      ["87", "Wandsworth", 610],
      ["23", "Westbourne Park", 780],
      ["139", "West Hampstead", 1020],
    ],
    trains: [
      [6, "Reading", "1"],
      [14, "Didcot Parkway", "3", 4],
      [21, "Oxford", "8"],
      [36, "Reading", "1"],
    ],
  },
  {
    id: "afternoon",
    label: "Afternoon",
    time: "15:10",
    battery: 3.62,
    rssi: -69,
    buses: [
      ["87", "Wandsworth", 300],
      ["139", "West Hampstead", 540],
      ["9", "Aldwych", 900],
      ["23", "Westbourne Park", 1260],
    ],
    trains: [
      [9, "Reading", "2"],
      [24, "Oxford", "8", 0, true],
      [39, "Reading", "2"],
      [54, "Bristol Temple Meads", "6", 7],
    ],
  },
  {
    id: "evening",
    label: "Evening",
    time: "21:00",
    battery: 3.24,
    rssi: -84,
    buses: [
      ["N9", "Aldwych", 120],
      ["23", "Westbourne Park", 660],
      ["N87", "Wandsworth", 1500],
    ],
    trains: [
      [18, "Reading", "4"],
      [48, "Didcot Parkway", "3"],
    ],
  },
]

// ---------- time, in the demo config's zone ----------

/** Wall-clock parts of `date` in TZ. */
function parts(date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value])
  )
  return { ...p, ymd: `${p.year}-${p.month}-${p.day}` }
}

/** The next instant after `from` when the clock in TZ reads `hh:mm`. */
function nextAt(from, hhmm) {
  const [h, m] = hhmm.split(":").map(Number)
  for (let t = Math.ceil(from / 6e4) * 6e4; ; t += 6e4) {
    const p = parts(new Date(t))
    if (+p.hour === h && +p.minute === m) return t
  }
}

// ---------- data ----------

function proxyUrl() {
  if (process.env.TRMNL_API) return process.env.TRMNL_API
  const file = join(TRMNL_X, "config.json")
  if (!existsSync(file)) {
    throw new Error(
      "Set TRMNL_API to the trmnl-x proxy, or keep a config.json in trmnl-x."
    )
  }
  return JSON.parse(readFileSync(file, "utf8")).api
}

async function getJSON(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) })
  // The URL holds the proxy's address: report the path only.
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).pathname}`)
  return r.json()
}

/** The weather as it would look at `at`: the hourly row starts at that hour. */
function weatherAt(weather, at) {
  const hour = Math.floor(at / 36e5) * 3600
  const day = parts(new Date(at)).ymd
  return {
    ...weather,
    hourly: weather.hourly.filter((h) => h.dt >= hour),
    daily: weather.daily.filter((d) => parts(new Date(d.dt * 1000)).ymd >= day),
  }
}

const busesFor = (moment) =>
  moment.buses.map(([lineName, destinationName, timeToStation]) => ({
    lineName,
    destinationName,
    timeToStation,
  }))

const trainsFor = (moment, at) => ({
  trains: moment.trains.map(
    ([inMinutes, dest, platform, delay = 0, cancelled = false]) => {
      const sched = at + inMinutes * 6e4
      return {
        sched,
        exp: sched + delay * 6e4,
        delay,
        cancelled,
        platform,
        dest,
      }
    }
  ),
})

// ---------- render ----------

const api = proxyUrl()
const { lat, lon, aqiCity } = CONFIG.location
console.log("fetching weather and air quality…")
const [weather, aqi] = await Promise.all([
  getJSON(
    `${api}/weather?lat=${lat}&lon=${lon}&units=metric&exclude=minutely,alerts`
  ),
  getJSON(`${api}/waqi/feed/${encodeURIComponent(aqiCity)}`),
])

const scratch = mkdtempSync(join(tmpdir(), "trmnl-x-preview-"))
for (const f of [
  "render.mjs",
  "style.css",
  "compliments.json",
  "package.json",
]) {
  cpSync(join(TRMNL_X, f), join(scratch, f))
}
cpSync(join(TRMNL_X, "icons"), join(scratch, "icons"), { recursive: true })
symlinkSync(join(TRMNL_X, "node_modules"), join(scratch, "node_modules"))
writeFileSync(join(scratch, "config.json"), JSON.stringify(CONFIG, null, 2))
const cache = join(scratch, ".cache")
mkdirSync(cache)

const syncedAt = Date.now()
const rendered = []
const leaks = [new URL(api).host, "127.0.0.1"]
rmSync(OUT, { recursive: true, force: true })

for (const moment of MOMENTS) {
  const at = nextAt(syncedAt, moment.time)
  const p = parts(new Date(at))
  const save = (key, data) =>
    writeFileSync(join(cache, `${key}.json`), JSON.stringify(data))
  save("weather", weatherAt(weather, at))
  save("aqi", aqi)
  save("buses", busesFor(moment))
  // Written last: render.mjs reuses a trains cache under a minute old.
  save("trains", trainsFor(moment, at))

  rmSync(join(scratch, "out"), { recursive: true, force: true })
  execFileSync("node", ["render.mjs", `${p.ymd}T${moment.time}`], {
    cwd: scratch,
    env: {
      ...process.env,
      BATTERY_VOLTAGE: String(moment.battery),
      RSSI: String(moment.rssi),
    },
    stdio: ["ignore", "ignore", "pipe"],
  })

  const pages = readdirSync(join(scratch, "out"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => f.replace(/\.html$/, ""))
  mkdirSync(join(OUT, moment.id), { recursive: true })
  for (const page of pages) {
    const html = readFileSync(join(scratch, "out", `${page}.html`), "utf8")
    if (html.includes('class="notice error')) {
      throw new Error(`${moment.id}/${page}: a widget failed to render`)
    }
    if (leaks.some((s) => html.includes(s))) {
      throw new Error(`${moment.id}/${page}: holds the proxy's address`)
    }
    writeFileSync(join(OUT, moment.id, `${page}.html`), html)
  }
  rendered.push({
    id: moment.id,
    label: moment.label,
    at: `${p.ymd}T${moment.time}`,
    battery: moment.battery,
    rssi: moment.rssi,
    pages,
  })
  console.log(`${moment.id}: ${p.ymd} ${moment.time}, ${pages.join(", ")}`)
}
rmSync(scratch, { recursive: true, force: true })

const pageOrder = ["home", "family", "outside"]
const pages = [...new Set(rendered.flatMap((m) => m.pages))].toSorted(
  (a, b) => pageOrder.indexOf(a) - pageOrder.indexOf(b)
)
writeFileSync(
  DATA,
  `// Written by \`pnpm sync:preview\` (scripts/sync-preview.mjs): don't edit.

/** When the demo pages in public/preview were rendered. */
export const syncedAt = ${JSON.stringify(new Date(syncedAt).toISOString())}

/** The playlist, in the order the device shows it. */
export const previewPages = ${JSON.stringify(pages)} as const

export type PreviewPage = (typeof previewPages)[number]

/** Each moment's pages live in public/preview/<id>/<page>.html. */
export const moments = ${JSON.stringify(
    rendered.map(({ id, label, at, battery, rssi }) => ({
      id,
      label,
      at,
      battery,
      rssi,
    })),
    null,
    2
  )} as const

export type Moment = (typeof moments)[number]
`
)
execFileSync("pnpm", ["exec", "oxfmt", DATA], { cwd: ROOT, stdio: "inherit" })
console.log(`wrote ${rendered.length} moments to public/preview`)
