import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

/** Chrome for every page: the landing page, the reference and the 404. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  )
}
