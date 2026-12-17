export type InlinePart = { text: string; code: boolean; href?: string }

/**
 * A tiny subset of Markdown for one line of copy: `code` and [links](url).
 * A link's text may itself be code: [`eza`](https://…). Anything else,
 * including an unmatched backtick or bracket, stays literal text.
 */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = []
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0
    if (start > last) parts.push({ text: text.slice(last, start), code: false })
    const [whole, label, href, code] = match
    if (label !== undefined && href !== undefined) {
      const isCode =
        label.length > 2 && label.startsWith("`") && label.endsWith("`")
      parts.push({
        text: isCode ? label.slice(1, -1) : label,
        code: isCode,
        href,
      })
    } else {
      parts.push({ text: code ?? "", code: true })
    }
    last = start + whole.length
  }
  if (last < text.length) parts.push({ text: text.slice(last), code: false })
  return parts
}
