import { createFileRoute } from "@tanstack/react-router"

import { Eyebrow } from "@/components/eyebrow"
import { InlineText } from "@/components/inline-text"
import { PreviewViewer } from "@/components/preview-viewer"
import { SiteShell } from "@/components/site-shell"
import { syncedAt } from "@/data/preview"
import { site } from "@/lib/site"

const TITLE = "Preview — trmnl-x"
const DESCRIPTION =
  "Every trmnl-x page as the panel shows it, from a demo config: flip pages, change the time of day and toggle the e-ink greys."
const URL = `${site.url}/preview`

export const Route = createFileRoute("/preview")({
  // Overrides the root's page-specific tags; the rest carry over.
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: Preview,
})

const rendered = new Date(syncedAt).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/London",
})

function Preview() {
  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl px-6 pt-16 pb-24">
        <Eyebrow>Preview</Eyebrow>
        <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight">
          Play with the panel
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">
          <InlineText
            text={`The live preview from \`npm run dev\`, online: every page as trmnl-x renders it, from a demo config with made-up people. Pick a time of day to see the buses, trains, bins and greeting change, and the battery and Wi-Fi icons with them. Weather and air quality are London's on ${rendered}.`}
          />
        </p>

        <div className="mt-10">
          <PreviewViewer />
        </div>
      </main>
    </SiteShell>
  )
}
