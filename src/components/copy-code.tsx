import { CheckIcon, CopyIcon } from "lucide-react"

import { useCopy } from "@/hooks/use-copy"
import { codeClass } from "@/lib/code"
import { cn } from "@/lib/utils"

/** A command that copies itself when clicked, styled as inline code. */
export function CopyCode({ command }: { command: string }) {
  const { copied, copy } = useCopy(command)
  const Icon = copied ? CheckIcon : CopyIcon

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${command}`}
        title="Copy"
        className={cn(
          codeClass,
          "cursor-copy transition-colors select-text hover:bg-border focus-visible:outline-2 focus-visible:outline-ring"
        )}
      >
        {command}
        {/* The check takes the icon's place, so nothing moves */}
        <Icon
          aria-hidden
          className={cn(
            "ms-1.5 inline size-[0.85em] align-[-0.1em]",
            copied ? "text-primary" : "text-muted-foreground"
          )}
        />
      </button>
      <output className="sr-only">{copied ? "Copied" : ""}</output>
    </>
  )
}
