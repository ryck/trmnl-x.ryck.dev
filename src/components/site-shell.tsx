import { buttonVariants } from "@/components/ui/button"

import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

/** Chrome for every page: the landing page, the reference and the 404. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      {/* First stop for the keyboard, shown only once focused, as on
          ryck.dev: above the window until then, not sr-only, which would
          strip its padding. Over the sticky header, which is z-50 */}
      <a
        href="#content"
        className={`fixed start-4 top-3 z-[60] -translate-y-16 focus:translate-y-0 ${buttonVariants()}`}
      >
        Skip to content
      </a>
      <SiteHeader />
      {/* Focusable, so the skip link moves focus here, not just the view */}
      <div id="content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </div>
      <SiteFooter />
    </div>
  )
}
