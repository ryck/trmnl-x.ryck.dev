import type { SVGProps } from "react"

/**
 * The project mark: an e-ink panel with two lines of text and an amber tile.
 * Kept in sync with `public/favicon.svg` and `public/logo.svg`.
 */
export function MarkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden {...props}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="6" y="10" width="52" height="44" rx="8" />
        <path d="M17 24 H40" />
        <path d="M17 34 H30" />
      </g>
      {/* The tile carries the accent, as in public/logo.svg. */}
      <rect x="35" y="31" width="12" height="12" rx="3" fill="var(--primary)" />
    </svg>
  )
}
