# Agents guidelines

Website for https://github.com/ryck/trmnl-x, served at https://trmnl-x.ryck.dev.

- Stack: TanStack Start (prerendered, static `dist/client`), React 19, Tailwind v4, shadcn/ui `base-nova` on Base UI. pnpm.
- Keep the chrome in step with the sibling sites (dotfiles.ryck.dev, shadcn-family-tree, rtk-query-devtools): `src/lib/link.ts`, `src/components/theme-toggle.tsx`, `site-header.tsx`, `site-footer.tsx` and the palette in `src/styles/globals.css`.
- Navigating elements are links: use `buttonVariants` on `<Link>`/`<a>`, or `Button` with `nativeButton={false}` and `render`.
- Content lives in TS modules (`src/data`, `src/lib/site.ts`), not fetched at runtime. `src/data/reference.ts` mirrors the trmnl-x README. `src/data/changelog.md` is a copy of the trmnl-x `CHANGELOG.md`: run `pnpm sync:changelog` when that changes, never edit it here. `public/screens` are copies of the trmnl-x `docs/*.png` demo screenshots; never use real (personal) renders. `public/preview` and `src/data/preview.ts` are written by `pnpm sync:preview` from the demo config in `scripts/preview-config.json`; never edit them by hand or render them from a real config.
- Before committing: `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build`.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
