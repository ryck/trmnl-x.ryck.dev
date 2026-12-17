import { describe, expect, it } from "vitest"

import { parseInline } from "./inline"

describe("parseInline", () => {
  it("splits text and backticked code", () => {
    expect(parseInline("run `gst -u .` in a repo")).toEqual([
      { text: "run ", code: false },
      { text: "gst -u .", code: true },
      { text: " in a repo", code: false },
    ])
  })

  it("parses links, with plain or code text", () => {
    expect(
      parseInline(
        "[Starship](https://starship.rs) and [`eza`](https://eza.rocks)"
      )
    ).toEqual([
      { text: "Starship", code: false, href: "https://starship.rs" },
      { text: " and ", code: false },
      { text: "eza", code: true, href: "https://eza.rocks" },
    ])
  })

  it("returns plain text untouched", () => {
    expect(parseInline("no code here")).toEqual([
      { text: "no code here", code: false },
    ])
  })

  it("keeps unmatched backticks and brackets as text", () => {
    expect(parseInline("a `b [c] (d)")).toEqual([
      { text: "a `b [c] (d)", code: false },
    ])
  })
})
