import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { moments, previewPages } from "./preview"

const publicDir = fileURLToPath(
  new URL("../../public/preview", import.meta.url)
)

describe("preview", () => {
  it("has every page of every moment in public/preview", () => {
    for (const moment of moments) {
      for (const page of previewPages) {
        expect(existsSync(`${publicDir}/${moment.id}/${page}.html`)).toBe(true)
      }
    }
  })
})
