// Written by `pnpm sync:preview` (scripts/sync-preview.mjs): don't edit.

/** When the demo pages in public/preview were rendered. */
export const syncedAt = "2026-12-25T12:22:08.370Z"

/** The playlist, in the order the device shows it. */
export const previewPages = ["home", "family", "outside"] as const

export type PreviewPage = (typeof previewPages)[number]

/** Each moment's pages live in public/preview/<id>/<page>.html. */
export const moments = [
  {
    id: "morning",
    label: "Morning",
    at: "2026-12-26T07:40",
    battery: 4.12,
    rssi: -52,
  },
  {
    id: "afternoon",
    label: "Afternoon",
    at: "2026-12-25T15:10",
    battery: 3.62,
    rssi: -69,
  },
  {
    id: "evening",
    label: "Evening",
    at: "2026-12-25T21:00",
    battery: 3.24,
    rssi: -84,
  },
] as const

export type Moment = (typeof moments)[number]
