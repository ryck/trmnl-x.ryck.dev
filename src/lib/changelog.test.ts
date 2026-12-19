import { describe, expect, it } from "vitest"

import markdown from "@/data/changelog.md?raw"
import { formatDay, parseChangelog } from "./changelog"

describe("parseChangelog", () => {
  it("parses the intro, days, groups and entries", () => {
    expect(
      parseChangelog(
        "# Changelog\n\nIntro.\n\n## 2026-11-30\n\n### Added\n\n- `a`.\n- b.\n"
      )
    ).toEqual({
      intro: ["Intro."],
      days: [
        {
          date: "2026-11-30",
          groups: [{ title: "Added", entries: ["`a`.", "b."] }],
        },
      ],
    })
  })

  it.each([
    ["a nested bullet", "## 2026-11-30\n### Added\n- a\n  - b"],
    ["a wrapped bullet", "## 2026-11-30\n### Added\n- a\nand b"],
    ["a bullet outside a group", "## 2026-11-30\n- a"],
    ["a heading that isn't a day", "## Unreleased"],
    ["a table", "| a | b |"],
  ])("throws on %s", (_, source) => {
    expect(() => parseChangelog(source)).toThrow(/Unexpected line/)
  })
})

describe("the synced changelog", () => {
  const { days } = parseChangelog(markdown)
  const groups = days.flatMap((day) => day.groups)

  it("has unique dates, used as page anchors", () => {
    expect(days.length).toBeGreaterThan(0)
    const dates = days.map((day) => day.date)
    expect(new Set(dates).size).toBe(dates.length)
  })

  it("has no empty days or groups", () => {
    for (const day of days) expect(day.groups.length).toBeGreaterThan(0)
    for (const group of groups) {
      expect(group.entries.length).toBeGreaterThan(0)
    }
  })

  // InlineText renders only code and links, and a relative link would point
  // at this site rather than the repo.
  it("has no bold text or relative links", () => {
    for (const entry of groups.flatMap((group) => group.entries)) {
      expect(entry).not.toMatch(/\*\*|\]\((?!https:\/\/)/)
    }
  })
})

describe("formatDay", () => {
  it("formats an ISO date", () => {
    expect(formatDay("2026-11-30")).toBe("30 November 2026")
  })
})
