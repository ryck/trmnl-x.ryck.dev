import { CopyCode } from "@/components/copy-code"
import { codeClass } from "@/lib/code"
import { textLink } from "@/lib/link"
import { parseInline } from "@/lib/inline"
import { cn } from "@/lib/utils"

/** Colours the ✓ and ✗ in plain text, as the `update` script does. */
const colourMarks = (text: string) =>
  text.split(/([✓✗])/).map((piece, i) =>
    piece === "✓" || piece === "✗" ? (
      <span
        key={i}
        className={piece === "✓" ? "text-success" : "text-destructive"}
      >
        {piece}
      </span>
    ) : (
      piece
    )
  )

/**
 * Renders `code` and [links](url) in a plain string; the rest is text. Code
 * that is one of `commands` copies itself when clicked.
 */
export function InlineText({
  text,
  commands,
}: {
  text: string
  commands?: ReadonlySet<string>
}) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.code && !part.href && commands?.has(part.text)) {
          return <CopyCode key={i} command={part.text} />
        }
        const content = part.code ? (
          <code
            className={cn(
              codeClass,
              // The link's own hairline vanishes against the code chip, which
              // left linked code looking like plain code.
              part.href &&
                "underline decoration-muted-foreground underline-offset-2"
            )}
          >
            {part.text}
          </code>
        ) : (
          colourMarks(part.text)
        )
        return part.href ? (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noreferrer"
            className={textLink}
          >
            {content}
          </a>
        ) : (
          <span key={i}>{content}</span>
        )
      })}
    </>
  )
}
