/**
 * Renders the animated OG card into `public/`: og.gif, and og.mp4 with the
 * same frames for apps that only animate `og:video` (Telegram). The device
 * cycles through every screen in `public/screens`, crossfading between them.
 *
 * Run after changing the template or the screenshots:
 *   pnpm build && pnpm images
 *
 * Adapted from dotfiles.ryck.dev's scripts/images.mjs: the template's
 * @font-face rules point at the woff2 files the build ships, so the card uses
 * the real brand typefaces. Needs Playwright's Chromium and ffmpeg on PATH.
 */
import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"

const HERE = dirname(fileURLToPath(import.meta.url))
const ASSETS = resolve(HERE, "../dist/client/assets")
const PUBLIC = resolve(HERE, "../public")
const TEMPLATE = resolve(HERE, "og-image.html")
const RESOLVED = resolve(HERE, "og-image.resolved.html")

/** The playlist, in the order the device shows it (as in screen-tabs.tsx). */
const SCREENS = [
  ["home", "Home"],
  ["family", "Family"],
  ["outside", "Outside"],
]
const HOLD = 2.4 // seconds each screen stays up
const FADE_STEPS = 6 // frames per crossfade
const FADE_STEP = 0.06 // seconds per crossfade frame

function findFont(prefix) {
  if (!existsSync(ASSETS)) {
    throw new Error(`No build output at ${ASSETS}. Run \`pnpm build\` first.`)
  }
  // Filenames carry a content hash, so match on the stable prefix.
  const match = readdirSync(ASSETS).find(
    (f) => f.startsWith(prefix) && f.endsWith(".woff2")
  )
  if (!match) {
    throw new Error(`Could not find "${prefix}*.woff2" in ${ASSETS}`)
  }
  return `file://${ASSETS}/${match}`
}

const html = readFileSync(TEMPLATE, "utf8")
  .replace("FONT_INTER", findFont("inter-latin-wght-normal"))
  .replace("FONT_MONO", findFont("jetbrains-mono-latin-wght-normal"))
  .replace(
    "SCREENS",
    SCREENS.map(
      ([id]) => `<img src="file://${PUBLIC}/screens/${id}.png">`
    ).join("")
  )
  .replace("TABS", SCREENS.map(([, label]) => `<div>${label}</div>`).join(""))

/**
 * Frames as [from, to, mix, seconds]: screen `from` fading into `to`. The first
 * frame is the finished Home card, as X and some other sites show only that.
 */
const frames = []
for (let i = 0; i < SCREENS.length; i++) {
  const next = (i + 1) % SCREENS.length
  frames.push([i, next, 0, HOLD])
  for (let step = 1; step <= FADE_STEPS; step++) {
    frames.push([i, next, step / FADE_STEPS, FADE_STEP])
  }
}
// The loop ends on a full Home frame, so drop the duplicate of the first.
frames.pop()

const browser = await chromium.launch()
const dir = mkdtempSync(join(tmpdir(), "og-gif-"))
try {
  writeFileSync(RESOLVED, html)
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(`file://${RESOLVED}`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)

  const list = []
  for (const [index, [from, to, mix, seconds]] of frames.entries()) {
    await page.evaluate(
      (state) => {
        document.querySelectorAll(".screen img").forEach((img, i) => {
          img.style.opacity =
            i === state.from ? 1 - state.mix : i === state.to ? state.mix : 0
        })
        // The tab switches halfway through the fade
        const on = state.mix < 0.5 ? state.from : state.to
        document.querySelectorAll(".tabs div").forEach((tab, i) => {
          tab.className = i === on ? "on" : ""
        })
      },
      { from, to, mix }
    )
    const file = join(dir, `${index}.png`)
    await page.screenshot({ path: file })
    list.push(`file '${file}'`, `duration ${seconds}`)
  }
  // The concat demuxer ignores the last duration unless the file repeats
  list.push(list.at(-2))
  writeFileSync(join(dir, "frames.txt"), list.join("\n"))

  const input = [
    "-v",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    join(dir, "frames.txt"),
  ]
  execFileSync("ffmpeg", [
    ...input,
    "-vf",
    "split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=5",
    "-loop",
    "0",
    resolve(PUBLIC, "og.gif"),
  ])
  execFileSync("ffmpeg", [
    ...input,
    "-fps_mode",
    "cfr",
    "-r",
    "30",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    resolve(PUBLIC, "og.mp4"),
  ])
} finally {
  await browser.close()
  rmSync(dir, { recursive: true })
  if (existsSync(RESOLVED)) unlinkSync(RESOLVED)
}
