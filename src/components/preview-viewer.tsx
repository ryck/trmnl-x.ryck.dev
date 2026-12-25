import * as React from "react"
import { Tabs } from "@base-ui/react/tabs"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"
import {
  BatteryFullIcon,
  BatteryLowIcon,
  BatteryMediumIcon,
  BatteryWarningIcon,
  CloudSunIcon,
  ContrastIcon,
  HouseIcon,
  LayoutGridIcon,
  MoonIcon,
  SunIcon,
  SunriseIcon,
  UsersIcon,
  WifiHighIcon,
  WifiIcon,
  WifiLowIcon,
  WifiZeroIcon,
  type LucideIcon,
} from "lucide-react"

import { PanelFrame } from "@/components/panel-frame"
import { moments, previewPages, type PreviewPage } from "@/data/preview"
import { cn } from "@/lib/utils"

type View = "all" | PreviewPage

const PAGE_ICONS: Record<string, LucideIcon> = {
  home: HouseIcon,
  family: UsersIcon,
  outside: CloudSunIcon,
}
const MOMENT_ICONS: Record<string, LucideIcon> = {
  morning: SunriseIcon,
  afternoon: SunIcon,
  evening: MoonIcon,
}
const VIEWS: View[] = ["all", ...previewPages]

const title = (s: string) => s[0].toUpperCase() + s.slice(1)

/** The same steps as the header icons on the panel (see the reference). */
function BatteryGlyph({ volts }: { volts: number }) {
  const pct = (volts - 3) / 0.012
  const props = { "aria-hidden": true, className: "size-4" }
  if (pct >= 75) return <BatteryFullIcon {...props} />
  if (pct >= 40) return <BatteryMediumIcon {...props} />
  if (pct >= 15) return <BatteryLowIcon {...props} />
  return <BatteryWarningIcon {...props} />
}
function WifiGlyph({ rssi }: { rssi: number }) {
  const props = { "aria-hidden": true, className: "ml-2 size-4" }
  if (rssi >= -60) return <WifiIcon {...props} />
  if (rssi >= -70) return <WifiHighIcon {...props} />
  if (rssi >= -80) return <WifiLowIcon {...props} />
  return <WifiZeroIcon {...props} />
}

const segmented =
  "relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg border bg-muted/40 p-1"
const segment =
  "group relative z-10 flex min-h-9 items-center gap-2 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

/**
 * The local `npm run dev` preview, for the web: every page of the demo
 * render, at a few moments of the day, with the e-ink look and the same
 * keyboard shortcuts.
 */
export function PreviewViewer() {
  const [view, setView] = React.useState<View>("all")
  const [momentId, setMomentId] = React.useState<string>(moments[0].id)
  const [eink, setEink] = React.useState(true)
  const moment = moments.find((m) => m.id === momentId) ?? moments[0]

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      // The tabs and toggles handle their own arrow keys.
      const target = event.target
      if (
        target instanceof Element &&
        target.closest('[role="tablist"], [role="group"], input')
      )
        return
      const key = event.key.toLowerCase()
      const page = Number(event.key)
      if (key === "escape") setView("all")
      else if (key === "g") setEink((on) => !on)
      else if (key === "t") {
        setMomentId((id) => {
          const i = moments.findIndex((m) => m.id === id)
          return moments[(i + 1) % moments.length].id
        })
      } else if (page >= 1 && page <= previewPages.length) {
        setView(previewPages[page - 1])
      } else if (key === "arrowleft" || key === "arrowright") {
        const step = key === "arrowright" ? 1 : -1
        setView((current) => {
          const i = previewPages.indexOf(current as PreviewPage)
          const n = previewPages.length
          const next = i < 0 ? (step > 0 ? 0 : n - 1) : (i + step + n) % n
          return previewPages[next]
        })
      } else return
      event.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const src = (page: string) => `/preview/${moment.id}/${page}.html`
  const frameTitle = (page: string) =>
    `The ${title(page)} page, ${moment.label.toLowerCase()}`

  return (
    <Tabs.Root value={view} onValueChange={(v) => setView(v as View)}>
      {/* Which page and the panel's look; then when, and what the device reported */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs.List aria-label="Pages" activateOnFocus className={segmented}>
            {VIEWS.map((id) => {
              const Icon = id === "all" ? LayoutGridIcon : PAGE_ICONS[id]
              return (
                <Tabs.Tab
                  key={id}
                  value={id}
                  className={cn(segment, "data-active:text-foreground")}
                >
                  <Icon
                    aria-hidden
                    className="size-4 group-data-active:text-primary"
                  />
                  {title(id)}
                </Tabs.Tab>
              )
            })}
            <Tabs.Indicator className="absolute top-1 left-0 h-[calc(100%-0.5rem)] w-(--active-tab-width) translate-x-(--active-tab-left) rounded-md bg-background shadow-sm ring-1 ring-border transition-[translate,width] duration-300 ease-out" />
          </Tabs.List>
          <Toggle
            pressed={eink}
            onPressedChange={setEink}
            title="The panel's ink and paper (G)"
            className="group inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-pressed:bg-muted/60 data-pressed:text-foreground"
          >
            <ContrastIcon
              aria-hidden
              className="size-4 group-data-pressed:text-primary"
            />
            E-ink
          </Toggle>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ToggleGroup
            aria-label="Time of day"
            value={[momentId]}
            onValueChange={(value) => value[0] && setMomentId(value[0])}
            className={segmented}
          >
            {moments.map((m) => {
              const Icon = MOMENT_ICONS[m.id] ?? SunIcon
              return (
                <Toggle
                  key={m.id}
                  value={m.id}
                  className={cn(
                    segment,
                    "data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-sm data-pressed:ring-1 data-pressed:ring-border"
                  )}
                >
                  <Icon
                    aria-hidden
                    className="size-4 group-data-pressed:text-primary"
                  />
                  {m.label}
                  <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                    {m.at.slice(11)}
                  </span>
                </Toggle>
              )
            })}
          </ToggleGroup>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs text-muted-foreground tabular-nums"
            title="Battery and Wi-Fi the device reported for this render"
          >
            <BatteryGlyph volts={moment.battery} />
            {moment.battery.toFixed(2)} V
            <WifiGlyph rssi={moment.rssi} />
            {moment.rssi} dBm
          </span>
        </div>
      </div>

      <Tabs.Panel value="all" className="mt-6">
        <ul className="grid gap-6 md:grid-cols-2">
          {previewPages.map((page) => {
            const Icon = PAGE_ICONS[page]
            return (
              <li key={page} className="group relative">
                <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground group-hover:text-foreground">
                  <Icon aria-hidden className="size-4" />
                  {title(page)}
                </p>
                <PanelFrame
                  src={src(page)}
                  title={frameTitle(page)}
                  eink={eink}
                  className="transition-transform duration-300 group-hover:-translate-y-1"
                />
                {/* Over the card rather than around it: an iframe can't sit in a button */}
                <button
                  type="button"
                  onClick={() => setView(page)}
                  aria-label={`Open the ${title(page)} page`}
                  className="absolute inset-0 cursor-zoom-in rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                />
              </li>
            )
          })}
        </ul>
      </Tabs.Panel>
      {previewPages.map((page) => (
        <Tabs.Panel key={page} value={page} className="mt-6">
          <PanelFrame src={src(page)} title={frameTitle(page)} eink={eink} />
        </Tabs.Panel>
      ))}

      <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <Shortcut keys={["←", "→"]}>pages</Shortcut>
        <Shortcut keys={["1", `${previewPages.length}`]} joiner="–">
          jump
        </Shortcut>
        <Shortcut keys={["Esc"]}>all</Shortcut>
        <Shortcut keys={["T"]}>time of day</Shortcut>
        <Shortcut keys={["G"]}>e-ink</Shortcut>
      </p>
    </Tabs.Root>
  )
}

function Shortcut({
  keys,
  joiner = " ",
  children,
}: {
  keys: string[]
  joiner?: string
  children: React.ReactNode
}) {
  return (
    <span className="hidden items-center gap-1.5 sm:inline-flex">
      {keys.map((key, i) => (
        <React.Fragment key={key}>
          {i > 0 && joiner.trim()}
          <kbd className="rounded border border-b-2 px-1.5 py-0.5 font-mono text-[11px]">
            {key}
          </kbd>
        </React.Fragment>
      ))}
      {children}
    </span>
  )
}
