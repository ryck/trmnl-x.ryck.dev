import { MarkIcon } from "./mark-icon"
import { site } from "@/lib/site"

/**
 * `trmnl-x` with the tail in amber, the way the sibling project sites split
 * their names.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className}>
      <MarkIcon className="mr-2 inline size-4 align-[-2px]" />
      {/* Just the mark on phones, to leave room for the nav. The
          name stays for screen readers. */}
      <span className="max-[479px]:sr-only">
        <span className="font-mono">{site.nameLead}</span>
        <span className="font-mono text-primary">{site.nameAccent}</span>
      </span>
    </span>
  )
}
