export type ChangelogGroup = { title: string; entries: string[] }

export type ChangelogDay = {
  /** ISO date, also the day's anchor on the page. */
  date: string
  groups: ChangelogGroup[]
}

export type Changelog = { intro: string[]; days: ChangelogDay[] }

/**
 * Parses trmnl-x's CHANGELOG.md: a title, intro paragraphs, then a `##` per
 * day, a `###` per kind of change and one-line bullets. Throws on anything else,
 * so new syntax there fails the build rather than rendering wrongly. Inline
 * Markdown is left for InlineText.
 */
export function parseChangelog(markdown: string): Changelog {
  const intro: string[] = []
  const days: ChangelogDay[] = []

  for (const [i, line] of markdown.split("\n").entries()) {
    const day = days.at(-1)
    const group = day?.groups.at(-1)

    if (line === "" || (i === 0 && line.startsWith("# "))) continue
    if (/^## \d{4}-\d{2}-\d{2}$/.test(line)) {
      days.push({ date: line.slice(3), groups: [] })
    } else if (day && line.startsWith("### ")) {
      day.groups.push({ title: line.slice(4), entries: [] })
    } else if (group && line.startsWith("- ")) {
      group.entries.push(line.slice(2))
    } else if (!day && /^[A-Z]/.test(line)) {
      intro.push(line)
    } else {
      throw new Error(`Unexpected line ${i + 1} in the changelog: ${line}`)
    }
  }

  return { intro, days }
}

// Fixed locale and time zone, so the prerendered and hydrated text match.
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/** "2026-11-30" → "30 November 2026" */
export const formatDay = (date: string) => dayFormat.format(new Date(date))
