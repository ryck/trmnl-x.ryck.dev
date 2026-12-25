# trmnl-x.ryck.dev

The website for [ryck/trmnl-x](https://github.com/ryck/trmnl-x): a landing page with the screens, highlights and how it works, an interactive preview of every page, a reference of every config key, the BYOS device API and the development commands, and the changelog.

Built like the other ryck.dev project sites ([dotfiles](https://dotfiles.ryck.dev), [shadcn-family-tree](https://shadcn-family-tree.ryck.dev), [rtk-query-devtools](https://rtk-query-devtools.ryck.dev)): TanStack Start prerendered to static HTML, Tailwind v4 and shadcn/ui (`base-nova`), deployed on Vercel.

## Development

```sh
pnpm install
pnpm dev        # https://trmnl-x.localhost
pnpm build      # static site in dist/client
pnpm preview
```

The dev URL comes from [portless](https://portless.sh). `PORTLESS=0 pnpm dev` skips it and uses Vite's own port.

Checks (also run in CI): `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`.

## Content

- **Reference page:** [`src/data/reference.ts`](./src/data/reference.ts) mirrors the trmnl-x README, which is the source of truth.
- **Changelog page:** [`src/data/changelog.md`](./src/data/changelog.md) is a copy of `CHANGELOG.md` from the trmnl-x repo, so don't edit it here. After that file changes, sync and commit it:

  ```sh
  pnpm sync:changelog
  ```

- **Screens:** `public/screens/*.png` are copies of `docs/*.png` in the trmnl-x repo, rendered from a demo config and cut to 16 greys. Copy them again when the screens change.
- **Preview page:** `/preview` shows `public/preview/<moment>/<page>.html`, rendered by trmnl-x's own `render.mjs` from the demo config in [`scripts/preview-config.json`](./scripts/preview-config.json) at three times of day, and listed in `src/data/preview.ts`. Both are written by the sync, so don't edit them here. Weather and air quality are fetched once through the trmnl-x proxy (`TRMNL_API`, or the `api` key of `../trmnl-x/config.json`); buses and trains are made up by the script. Re-run it after trmnl-x's pages change, and commit the result:

  ```sh
  pnpm sync:preview
  ```

- **OG card:** `public/og.gif` (and `og.mp4` beside it, for Telegram) shows the device cycling through every screen. It is rendered from `scripts/og-image.html` by `scripts/images.mjs` (needs Playwright's Chromium and ffmpeg); re-run it after the screens change:

  ```sh
  pnpm build && pnpm images
  ```
