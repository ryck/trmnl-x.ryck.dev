import { Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"

import { SiteShell } from "./site-shell"

/** The 404 page's title, and kept out of search results: for the root
 * route when nothing else matches, as in the 404.html the build writes. */
export const notFoundMeta = [
  { title: "Page not found · trmnl-x" },
  { name: "robots", content: "noindex" },
]

export function NotFound() {
  return (
    <SiteShell>
      <main className="mx-auto flex max-w-5xl flex-col items-start px-6 py-24 sm:py-32">
        <Badge variant="destructive" className="tracking-wide uppercase">
          Error
        </Badge>
        <h1 className="mt-4 font-heading text-3xl leading-tight font-semibold text-balance text-foreground sm:text-4xl">
          Nothing on this screen.
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          That page isn’t part of this site. Head back to the homepage, or look
          up a config key or endpoint in the reference.
        </p>
        <div className="mt-8 flex gap-3">
          {/*
            `buttonVariants` rather than the `Button` component: these navigate,
            so they have to stay real links. Base UI's Button offers no way to
            keep that. Composing it onto an anchor with the default
            `nativeButton` warns, and `nativeButton={false}` applies
            `role="button"`, which takes the link semantics away from assistive
            tech. The class helper gives identical styling with none of that.
          */}
          <Link to="/" className={buttonVariants({ size: "sm" })}>
            Go home
          </Link>
          <Link
            to="/reference"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Open the reference
          </Link>
        </div>
      </main>
    </SiteShell>
  )
}
