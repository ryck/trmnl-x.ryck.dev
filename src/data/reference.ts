/**
 * The reference page's content, transcribed from the trmnl-x README
 * (https://github.com/ryck/trmnl-x#readme). The README is the source of truth:
 * when it changes, update this file to match.
 *
 * Strings take `code` and [links](url), rendered by <InlineText>. An entry's
 * `href` links its term.
 */

export type Entry = { term: string; description: string; href?: string }
export type Group = { title?: string; entries: Entry[] }
export type Section = {
  id: string
  title: string
  intro?: string
  groups: Group[]
}

/** A file in the trmnl-x repo. */
const repo = (path: string) =>
  `https://github.com/ryck/trmnl-x/blob/main/${path}`

export const reference: Section[] = [
  {
    id: "configuration",
    title: "Configuration",
    intro: `Everything personal (location, people, stops, schedules) and every secret lives in one \`config.json\`, never in the code or the image. It is read from \`config.json\` in the project folder (\`/app/config.json\` in Docker), or the path in \`TRMNL_CONFIG\`. Start from [\`config.example.json\`](${repo("config.example.json")}).`,
    groups: [
      {
        title: "General",
        entries: [
          {
            term: "timezone",
            description:
              "IANA zone used for every date and time, e.g. `Europe/London`.",
          },
          {
            term: "api",
            description:
              "Base URL of a proxy exposing `/weather` ([OpenWeather One Call 3.0](https://openweathermap.org/api/one-call-3) format), `/tfl/...` ([TfL Unified API](https://api.tfl.gov.uk)) and `/waqi/...` ([WAQI](https://aqicn.org/api/)).",
          },
          {
            term: "location.lat, .lon",
            description: "Where the weather is for.",
          },
          {
            term: "location.aqiCity",
            description: "City name for the WAQI air-quality feed.",
          },
        ],
      },
      {
        title: "Transport",
        entries: [
          {
            term: "busStop.id, .name",
            description:
              "TfL StopPoint NaPTAN id (find it with `https://api.tfl.gov.uk/StopPoint/Search/<name>`) and the label to show.",
          },
          {
            term: "trains.from, .to",
            description:
              "CRS station codes for [Realtime Trains](https://www.realtimetrains.co.uk), e.g. `KGX` and `EDB`.",
          },
          { term: "trains.label", description: "The widget title." },
          {
            term: "trains.token",
            description:
              "Realtime Trains API token (`data.rtt.io`). Refresh tokens are exchanged for access tokens automatically.",
          },
        ],
      },
      {
        title: "Calendar and people",
        entries: [
          {
            term: "holidays[]",
            description:
              'Up to two bank holiday calendars from [Nager.Date](https://date.nager.at): the first is filled on the calendar, the second outlined. Default: `[{"country": "GB", "region": "GB-ENG", "label": "UK bank holiday", "localNames": true}]`.',
          },
          {
            term: "holidays[].country, .region",
            description:
              "[Country code](https://date.nager.at/Country), e.g. `GB` or `ES`, and an optional ISO 3166-2 region whose own holidays are added to the nationwide ones, e.g. `GB-SCT` or `ES-MD`. Without a region the UK loses Easter Monday and the August bank holiday.",
          },
          {
            term: "holidays[].label, .localNames",
            description:
              "Name in the calendar legend (default: the region or country code), and `true` to show holiday names in the local language instead of English, which also gives `GB` “Boxing Day” rather than “St. Stephen’s Day”.",
          },
          {
            term: "people[]",
            description:
              "`name`, `born` (`YYYY-MM-DDTHH:mm`) and an optional `timeUnknown: true`, which hides the time and counts from midnight.",
          },
        ],
      },
      {
        title: "Bins",
        entries: [
          {
            term: "bins.cutoffHour",
            description:
              "After this hour on collection day, show the next collection instead.",
          },
          {
            term: "bins.collections[]",
            description:
              "`name`, `icon` (a [Lucide](https://lucide.dev) name or a file in `icons/`), `dayOfWeek` (`0` is Sunday), `frequency` (`weekly` or `biweekly`), `weekOffset` (`0` or `1`, which fortnight) and the `referenceDate` the fortnights count from.",
          },
          {
            term: "bins.holidayExceptions",
            description:
              'Moved collections around bank holidays, as `{"original-date": "revised-date"}`.',
          },
          {
            term: "bins.source",
            description: "Optional note of where the schedule came from.",
          },
        ],
      },
      {
        title: "Guest Wi-Fi",
        entries: [
          {
            term: "wifi.ssid, .password, .security",
            description:
              "The network behind the QR code (`WPA`, `WEP` or `nopass`). Only the QR is drawn, never the password. Leave `wifi` out to hide it.",
          },
        ],
      },
      {
        title: "Compliments",
        entries: [
          {
            term: "complimentsFile",
            description:
              "Optional path to your own compliments file, used instead of the defaults in [`compliments.json`](https://github.com/ryck/trmnl-x/blob/main/compliments.json). Relative paths resolve next to `config.json`.",
          },
          {
            term: "compliments",
            description:
              'Optional entries added to the list in use, under the same keys, e.g. `{"12-03": ["Happy anniversary!"]}`.',
          },
        ],
      },
      {
        title: "Blocks",
        entries: [
          {
            term: "blocks",
            description:
              'Optional on/off switch per block, e.g. `{"trains": {"enabled": false}}`. Anything not listed stays on. A disabled block isn’t fetched and doesn’t need its config section, and a column with every block off disappears so the others widen.',
          },
          {
            term: "Home",
            description:
              "`weather`, `summary`, `hourly`, `forecast`, `aqi`, `progress`, `buses`, `trains`, `bins`.",
          },
          {
            term: "Family",
            description:
              "`ages`, `wifi`, `calendar`, and `holidays` (the list under the calendar).",
          },
          {
            term: "Outside",
            description:
              "`moon` (at the right of the current weather), `tiles`, `chart`, `week`; `weather` and `summary` appear here too.",
          },
          {
            term: "Every page",
            description: "`compliment`, the footer.",
          },
        ],
      },
      {
        title: "Server",
        entries: [
          {
            term: "server.port",
            description: "BYOS server port. Defaults to `4322`.",
          },
          {
            term: "server.pages",
            description:
              'Playlist order. Defaults to `["home", "family", "outside"]`.',
          },
          {
            term: "server.refreshSeconds",
            description:
              "How long the device sleeps between wake-ups. Defaults to `300`.",
          },
          {
            term: "server.renderMinutes",
            description:
              "How often the pages are re-rendered. Defaults to `5`.",
          },
        ],
      },
    ],
  },
  {
    id: "compliments",
    title: "Compliments",
    intro:
      'The footer picks one compliment per render by weighted lottery: every pool that matches the moment goes in the draw with its weight. Each key’s weight is shared by its entries, so a single `"12-25": ["Happy Christmas!"]` still wins most of the time on the day.',
    groups: [
      {
        entries: [
          { term: "YYYY-MM-DD", description: "That exact date. Weight 400." },
          {
            term: "MM-DD",
            description: "That day every year, e.g. `12-25`. Weight 300.",
          },
          {
            term: "birthday",
            description:
              "Someone in `people[]` has a birthday; `{name}` is replaced with their name. Weight 300.",
          },
          {
            term: "morning, afternoon, evening, night",
            description: "9–12, 12–18, 18–22, otherwise. Weight 60.",
          },
          {
            term: "day_<weather>, night_<weather>",
            description:
              "The current OpenWeather condition (`clear`, `clouds`, `rain`, `drizzle`, `snow`, `thunderstorm`, `mist`…) by day or night. Weight 40.",
          },
          { term: "<weather>", description: "The same, any time. Weight 30." },
          {
            term: "holiday",
            description:
              "Today is a holiday in one of the `holidays` calendars. Weight 50.",
          },
          {
            term: "anytime",
            description: "The fallback when fewer than 10 match. Weight 10.",
          },
        ],
      },
    ],
  },
  {
    id: "device-api",
    title: "Device API",
    intro:
      "The server speaks TRMNL’s [BYOS](https://docs.trmnl.com/go/diy/byos) protocol, so a stock TRMNL X talks to it directly. Unknown devices get `status: 202` (poll again), never a firmware reset.",
    groups: [
      {
        entries: [
          {
            term: "GET /api/setup",
            description:
              "First boot. Registers the device by its MAC address (the `ID` header) and returns an `api_key` and a `friendly_id`.",
          },
          {
            term: "GET /api/display",
            description:
              "Every wake-up. Returns the next page’s `image_url`, a `filename` that only changes with the image (so the device skips re-downloads) and `refresh_rate`. Records `Battery-Voltage` and `RSSI` for the header.",
          },
          {
            term: "POST /api/log",
            description: "Device error logs, printed to stdout.",
          },
          {
            term: "GET /images/<page>-<stamp>.png",
            description:
              "The rendered page: 1872×1404, 4-bit, exactly 16 evenly spaced greys, about 50–75 KB.",
          },
          {
            term: "GET /",
            description:
              "Status page: last render, devices with battery, signal and firmware, every current image and a “Render now” button.",
          },
        ],
      },
    ],
  },
  {
    id: "header",
    title: "Header icons",
    intro:
      "Every page shares a header with the time, date, weather, sunrise, sunset and moon phase, then two icons from the device’s last wake-up.",
    groups: [
      {
        entries: [
          {
            term: "Battery",
            description:
              "From `Battery-Voltage`, using TRMNL’s published `percent_charged` formula: full from 75%, medium from 40%, low from 15%, warning below.",
          },
          {
            term: "Wi-Fi",
            description:
              "From `RSSI`: full at −60 dBm or better, high to −70, low to −80, zero below.",
          },
        ],
      },
    ],
  },
  {
    id: "development",
    title: "Development",
    intro:
      "Needs Node 22+ and Google Chrome. The preview re-renders on every change and reloads the browser by itself.",
    groups: [
      {
        title: "Extending",
        entries: [
          {
            term: "AGENTS.md",
            href: repo("AGENTS.md"),
            description:
              "A map of the code and step-by-step recipes for adding widgets, pages and data sources, with the e-ink and privacy rules. Written for AI coding agents; point yours at it.",
          },
        ],
      },
      {
        title: "Commands",
        entries: [
          {
            term: "npm run dev",
            description:
              "Live preview at `http://localhost:4321`. Battery and Wi-Fi are random on each render so every header icon gets exercised; pin them with `BATTERY_VOLTAGE=3.9 RSSI=-60`.",
          },
          {
            term: 'node render.mjs "<date>"',
            description:
              "Renders at a fake time, e.g. `2026-12-25T08:00`, to check countdowns and bin days.",
          },
          {
            term: "npm --prefix server start",
            description:
              "Runs the BYOS server without Docker. `CHROME_PATH` defaults to Google Chrome on macOS.",
          },
        ],
      },
      {
        title: "Preview shortcuts",
        entries: [
          { term: "← →", description: "Previous and next page." },
          { term: "1–3", description: "Jump to a page." },
          { term: "Esc", description: "Show every page." },
          { term: "R", description: "Fetch fresh data and re-render." },
          { term: "G", description: "Toggle the e-ink greyscale filter." },
        ],
      },
    ],
  },
]
