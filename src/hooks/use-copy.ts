import * as React from "react"

/** Copies text to the clipboard. `copied` is true for a moment afterwards. */
export function useCopy(text: string) {
  const [copied, setCopied] = React.useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked; the command is selectable either way.
    }
  }

  return { copied, copy }
}
