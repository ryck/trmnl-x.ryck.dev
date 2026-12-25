import * as React from "react"

import { cn } from "@/lib/utils"

/** The TRMNL X panel, in CSS pixels: the size every page is rendered at. */
export const PANEL = { width: 1872, height: 1404 } as const

/** How long a new page takes to fade in over the old one. */
const FADE_MS = 200

/** The panel's 16 greys, from ink to paper, which is never quite white. */
const GREYS = Array.from({ length: 16 }, (_, i) =>
  (0.1 + (i * 0.78) / 15).toFixed(3)
).join(" ")

/**
 * The e-ink look as an SVG filter: rendered once per page, used by every
 * frame as `filter: url(#eink)`. It cuts each pixel to one of 16 greys, as
 * the server does before sending the image, on a paper-toned panel.
 */
export function EinkFilter() {
  return (
    <svg aria-hidden className="absolute size-0">
      <filter id="eink" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues={GREYS} />
          <feFuncG type="discrete" tableValues={GREYS} />
          <feFuncB type="discrete" tableValues={GREYS} />
        </feComponentTransfer>
      </filter>
    </svg>
  )
}

/**
 * One rendered page in the device's bezel. The page keeps its real 1872×1404
 * layout inside an iframe, scaled down to the frame's width, so its styles
 * never meet the site's. It stays hidden until the first measurement, so a
 * prerendered page never flashes at full size.
 *
 * A new page loads under cover of the old one, then fades in over it: no
 * blank frame between pages, and nothing but opacity animates.
 */
export function PanelFrame({
  src,
  title,
  eink,
  className,
}: {
  src: string
  title: string
  eink: boolean
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState<number | null>(null)
  // The page on show, and the pages that have finished loading.
  const [shown, setShown] = React.useState(src)
  const [loaded, setLoaded] = React.useState<ReadonlySet<string>>(new Set())

  // Once the new page has faded in, drop the old one from under it.
  React.useEffect(() => {
    if (shown === src || !loaded.has(src)) return
    const timer = setTimeout(() => setShown(src), FADE_MS)
    return () => clearTimeout(timer)
  }, [shown, src, loaded])

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setScale(el.clientWidth / PANEL.width)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={cn(
        "rounded-2xl border bg-neutral-900 p-2 shadow-xl sm:p-4 dark:bg-neutral-950",
        className
      )}
    >
      <div
        ref={ref}
        className={cn(
          "relative aspect-[1872/1404] w-full overflow-hidden rounded-md transition-colors",
          // The filter's paper, so there's no white flash while a page loads.
          eink ? "bg-[#e0e0e0]" : "bg-white"
        )}
      >
        {scale !== null &&
          [...new Set([shown, src])].map((page) => (
            // No sandbox: Chrome runs a sandboxed frame in its own process and
            // then skips the SVG filter. These are our own static pages, from
            // public/preview, with no scripts.
            // oxlint-disable-next-line react/iframe-missing-sandbox
            <iframe
              key={page}
              src={page}
              title={title}
              tabIndex={-1}
              scrolling="no"
              width={PANEL.width}
              height={PANEL.height}
              onLoad={() => setLoaded((set) => new Set(set).add(page))}
              style={{
                transform: `scale(${scale})`,
                transitionDuration: `${FADE_MS}ms`,
              }}
              className={cn(
                "pointer-events-none absolute top-0 left-0 origin-top-left border-0 transition-opacity ease-out",
                loaded.has(page) ? "opacity-100" : "opacity-0",
                eink && "[filter:url(#eink)]"
              )}
            />
          ))}
      </div>
    </div>
  )
}
