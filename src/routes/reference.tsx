import { createFileRoute } from "@tanstack/react-router"

import { Eyebrow } from "@/components/eyebrow"
import { InlineText } from "@/components/inline-text"
import {
  PageContentsBar,
  PageContentsBody,
  usePageContents,
} from "@/components/page-contents"
import { SiteShell } from "@/components/site-shell"
import { reference, type Section } from "@/data/reference"
import type { TableOfContentsItem } from "@/hooks/use-table-of-contents"
import { textLink } from "@/lib/link"
import { site } from "@/lib/site"

const TITLE = "Reference — trmnl-x"
const DESCRIPTION =
  "Every config.json key, the BYOS device API, the header icons and the development commands for trmnl-x."
const URL = `${site.url}/reference`

export const Route = createFileRoute("/reference")({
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
  component: Reference,
})

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** The anchor of a titled group, e.g. `aliases-folder-shortcuts`. */
const groupId = (section: Section, title: string) =>
  `${section.id}-${slug(title)}`

/** Sections, and their titled groups one level in, as in ryck.rocks' resume. */
const toc: TableOfContentsItem[] = reference.flatMap((section) => [
  { id: section.id, title: section.title, depth: 2 },
  ...section.groups.flatMap((group) =>
    group.title
      ? [{ id: groupId(section, group.title), title: group.title, depth: 3 }]
      : []
  ),
])

function Reference() {
  const contents = usePageContents(toc)

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl px-6 pt-16 pb-24">
        <Eyebrow>Reference</Eyebrow>
        <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight">
          Config, API and development
        </h1>
        <p className="mt-4 max-w-xl text-pretty text-muted-foreground">
          Every setting in <code className="font-mono">config.json</code>, what
          the device and the server say to each other, and how to work on the
          screens. The full story is in the{" "}
          <a
            href={site.readme}
            target="_blank"
            rel="noreferrer"
            className={textLink}
          >
            README
          </a>
          .
        </p>

        <PageContentsBar {...contents} />
        <PageContentsBody {...contents}>
          {reference.map((section) => (
            <section key={section.id} id={section.id} className="mt-16">
              <h2 className="font-heading text-2xl font-medium">
                {section.title}
              </h2>
              {section.intro ? (
                <p className="mt-2 max-w-2xl text-sm text-pretty text-muted-foreground">
                  <InlineText text={section.intro} />
                </p>
              ) : null}

              {section.groups.map((group, i) => (
                <div
                  key={group.title ?? i}
                  id={group.title ? groupId(section, group.title) : undefined}
                  className="mt-6"
                >
                  {group.title ? (
                    <h3 className="mb-2 font-mono text-xs tracking-[0.2em] text-primary uppercase">
                      {group.title}
                    </h3>
                  ) : null}
                  <dl className="divide-y rounded-xl border">
                    {group.entries.map((entry) => (
                      <div
                        key={entry.term}
                        className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr] sm:gap-6"
                      >
                        <dt className="font-mono text-sm text-foreground">
                          {entry.href ? (
                            <a
                              href={entry.href}
                              target="_blank"
                              rel="noreferrer"
                              className={textLink}
                            >
                              {entry.term}
                            </a>
                          ) : (
                            entry.term
                          )}
                        </dt>
                        <dd className="text-sm text-pretty text-muted-foreground">
                          <InlineText text={entry.description} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </section>
          ))}
        </PageContentsBody>
      </main>
    </SiteShell>
  )
}
