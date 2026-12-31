import { createFileRoute, Link } from "@tanstack/react-router"
import {
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  FileJsonIcon,
  ImageIcon,
  MonitorIcon,
  ScanIcon,
  TabletIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { Eyebrow } from "@/components/eyebrow"
import { InlineText } from "@/components/inline-text"
import { MarkIcon } from "@/components/mark-icon"
import { ScreenTabs } from "@/components/screen-tabs"
import { SiteShell } from "@/components/site-shell"
import { useCopy } from "@/hooks/use-copy"
import { homeUrl, runCommand, site } from "@/lib/site"

// Canonical per page, not in __root: links don't dedupe across routes, so a
// root canonical would also land on /reference, pointing it at the homepage.
export const Route = createFileRoute("/")({
  head: () => ({ links: [{ rel: "canonical", href: homeUrl }] }),
  component: Home,
})

/** From the README. */
const HIGHLIGHTS = [
  {
    title: "Made for e-ink",
    body: "Big type, hairlines and solid blacks, drawn at the panel’s native 1872×1404 and cut down to its 16 greys. Each screen is a 4-bit PNG of about 60 KB.",
  },
  {
    title: "No cloud in the loop",
    body: "A small [Hono](https://hono.dev) server speaks TRMNL’s [BYOS](https://docs.trmnl.com/go/diy/byos) protocol. The device wakes, asks for the next page, and sleeps. Your data never leaves your network.",
  },
  {
    title: "Live data that never blanks",
    body: "Weather from OpenWeather, buses from TfL, trains from [Realtime Trains](https://www.realtimetrains.co.uk), air quality from WAQI, holidays from Nager.Date. A flaky API falls back to its last good answer.",
  },
  {
    title: "One file for everything personal",
    body: "Names, birthdays, stops, bin days and every token live in one `config.json`, mounted read-only. The public image holds only code.",
  },
  {
    title: "Knows its own device",
    body: "The header shows the panel’s battery and Wi-Fi signal from its last wake-up, next to the time, weather, sunrise, sunset and moon phase.",
  },
  {
    title: "Designed in the browser",
    body: "A live preview re-renders on every save, pages with the arrow keys and fakes battery and signal so every icon gets seen.",
  },
]

/** What happens between a config file and the panel. */
const PIPELINE = [
  {
    Icon: FileJsonIcon,
    title: "Fetch",
    body: "`render.mjs` reads `config.json` and pulls weather, transport, air quality and holidays.",
  },
  {
    Icon: MonitorIcon,
    title: "Render",
    body: "It writes one self-contained HTML page per screen: CSS inlined, icons as SVG.",
  },
  {
    Icon: ScanIcon,
    title: "Capture",
    body: "Headless Chromium screenshots each page; `sharp` cuts it to 16 greys.",
  },
  {
    Icon: TabletIcon,
    title: "Display",
    body: "On each wake-up the TRMNL X gets the next page and how long to sleep.",
  },
]

function Home() {
  return (
    <SiteShell>
      <main>
        <section className="mx-auto w-full max-w-5xl px-6 pt-16 pb-10">
          <div className="flex items-center gap-3">
            <Eyebrow>e-ink · byos · docker</Eyebrow>
            <Badge
              variant="destructive"
              className="font-mono tracking-wide uppercase"
              title="Still in development: config keys and the image may change"
            >
              Alpha
            </Badge>
          </div>

          <div className="mt-4 flex items-start justify-between gap-6">
            <h1 className="max-w-2xl font-heading text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              A calm home dashboard,{" "}
              <span className="text-primary">served from your own box.</span>
            </h1>
            {/* Decorative: the wordmark in the header already names the site */}
            <MarkIcon className="hidden size-28 shrink-0 text-foreground md:block" />
          </div>

          <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
            <InlineText text="Weather, buses, trains, bin day, ages and the family calendar on a [TRMNL X](https://trmnl.com) e-ink panel, rendered by a small self-hosted server you run with Docker." />
          </p>

          <div className="mt-8 flex flex-col items-start gap-3">
            <CopyableCommand command={runCommand} label="Copy run command" />
            <p className="text-sm text-muted-foreground">
              <InlineText
                text={`Start from [\`config.example.json\`](${site.configExample}), or use the [compose file](${site.compose}). Then point the TRMNL X at \`http://<host>:4322\` during Wi-Fi setup.`}
              />
            </p>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to="/reference" />}
              className="mt-2"
            >
              Config and API reference
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-16">
          <ScreenTabs />
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/preview" />}
            className="mt-6"
          >
            Try the interactive preview
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </section>

        <section className="mx-auto grid w-full max-w-5xl gap-8 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex flex-col gap-1.5">
              <h2 className="font-heading font-medium text-primary">
                <InlineText text={item.title} />
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                <InlineText text={item.body} />
              </p>
            </div>
          ))}
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-24">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight">
            From a JSON file to sixteen shades of grey
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE.map(({ Icon, title, body }, i) => (
              <li
                key={title}
                className="relative flex flex-col gap-2 rounded-xl border p-5 transition-colors hover:border-muted-foreground/40"
              >
                <div className="flex items-center justify-between">
                  <Icon aria-hidden className="size-5 text-primary" />
                  <span className="font-mono text-xs text-muted-foreground">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="font-heading font-medium">{title}</h3>
                <p className="text-sm text-pretty text-muted-foreground">
                  <InlineText text={body} />
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <ImageIcon aria-hidden className="size-4 shrink-0" />
            <InlineText text="The screenshots above use a demo config, cut to 16 greys exactly as the device receives them." />
          </p>
        </section>
      </main>
    </SiteShell>
  )
}

function CopyableCommand({
  command,
  label,
}: {
  command: string
  label: string
}) {
  const { copied, copy } = useCopy(command)

  return (
    // Truncates below lg rather than scrolling: a sideways-scrolling box must
    // be keyboard-focusable (axe: scrollable-region-focusable), and the copy
    // button gives the exact line either way. From lg up it wraps if it must,
    // at spaces first and inside a long path only when it has to.
    <div className="flex max-w-full items-center gap-2 rounded-lg border bg-muted/50 py-1 pr-1 pl-3">
      <code className="min-w-0 truncate font-mono text-sm lg:overflow-visible lg:[overflow-wrap:anywhere] lg:whitespace-normal">
        {command}
      </code>
      <Button
        variant="ghost"
        size="icon"
        onClick={copy}
        aria-label={copied ? "Copied" : label}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  )
}
