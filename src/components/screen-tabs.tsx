import * as React from "react"
import { Tabs } from "@base-ui/react/tabs"
import { CloudSunIcon, HouseIcon, UsersIcon } from "lucide-react"

import { InlineText } from "@/components/inline-text"

/** The playlist, in the order the device shows it. */
const SCREENS = [
  {
    id: "home",
    label: "Home",
    Icon: HouseIcon,
    caption:
      "Weather now and over the next 24 hours (sunrise and sunset in line), the week ahead, air quality, how far through the year we are, live buses and trains, and which bins go out next.",
  },
  {
    id: "family",
    label: "Family",
    Icon: UsersIcon,
    caption:
      "Everyone’s age to the day, a countdown to Christmas, the month with weekends and bank holidays for up to two countries or regions, and a QR code that joins the guest Wi-Fi.",
  },
  {
    id: "outside",
    label: "Outside",
    Icon: CloudSunIcon,
    caption:
      "The detailed forecast: wind, UV, humidity, pressure, visibility and rain, a 24-hour temperature and rain chart, and an eight-day outlook.",
  },
] as const

/** The three pages behind tabs, shown exactly as the panel receives them. */
export function ScreenTabs() {
  const [value, setValue] = React.useState<string>(SCREENS[0].id)

  return (
    <Tabs.Root value={value} onValueChange={setValue}>
      <Tabs.List
        aria-label="Screens"
        activateOnFocus
        className="relative inline-flex gap-0.5 rounded-lg border bg-muted/40 p-1"
      >
        {SCREENS.map(({ id, label, Icon }) => (
          <Tabs.Tab
            key={id}
            value={id}
            className="group relative z-10 flex min-h-9 items-center gap-2 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-active:text-foreground"
          >
            <Icon
              aria-hidden
              className="size-4 group-data-active:text-primary"
            />
            {label}
          </Tabs.Tab>
        ))}
        {/* Slides between tabs, using the size and offset Base UI measures */}
        <Tabs.Indicator className="absolute top-1 left-0 h-[calc(100%-0.5rem)] w-(--active-tab-width) translate-x-(--active-tab-left) rounded-md bg-background shadow-sm ring-1 ring-border transition-[translate,width] duration-300 ease-out" />
      </Tabs.List>

      {SCREENS.map(({ id, label, caption }) => (
        // Kept mounted, so every screen is in the page's HTML
        <Tabs.Panel key={id} value={id} keepMounted className="mt-6">
          {/* The bezel: a dark frame around a white panel, like the device */}
          <div className="rounded-2xl border bg-neutral-900 p-3 shadow-xl sm:p-5 dark:bg-neutral-950">
            <img
              src={`/screens/${id}.png`}
              alt={`The ${label} screen: ${caption}`}
              width={1872}
              height={1404}
              loading={id === "home" ? "eager" : "lazy"}
              className="block aspect-[1872/1404] w-full animate-in rounded-md bg-white duration-500 fade-in"
            />
          </div>
          <p className="mt-4 max-w-2xl text-sm text-pretty text-muted-foreground">
            <InlineText text={caption} />
          </p>
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  )
}
