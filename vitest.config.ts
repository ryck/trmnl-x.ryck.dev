import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Node, not jsdom: the tests cover the reference data, not rendering.
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    // Explicit imports from "vitest" in every file, as in the sibling sites.
    globals: false,
  },
})
