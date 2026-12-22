# CLAUDE.md

Read-only, four-language guide to Velvento, rebuilt from a static 2007 site.

## Commands

`npm run typecheck`, `npm run lint`, `npm test`, then `npm run build` and `npm run test:e2e`.
One test file: `npx vitest run tests/unit/html.test.ts`.
`npm run import -- <old site folder> [--blob] [--dry-run]` is safe to repeat.
Test database migrations: set `PRISMA_ENV=test` before `npx prisma migrate deploy`.

## Departures from the global defaults

- **No Vue or Nuxt** (Chris, 2026-12-22): Express renders HTML from `src/views/`.
- **No CSRF protection:** no request changes anything. Add it with the first one that does.
- **Rate limit in memory**, no Redis: each Vercel instance counts separately (accepted risk).

## Things that are easy to break

- Views use the `html` tag from `src/views/html.ts`, which escapes values. Quote every attribute.
  `raw()` is only for fixed markup and page bodies cleaned by `scripts/import/html.ts`.
- Tailwind scans only `src/views` and `src/assets`. The browser script is `src/client/photos.ts`,
  compiled to `public/js/`; the CSP allows no inline scripts.
- `src/server.ts` must stay the only Vercel entry candidate that imports express.
- Import helmet's named middlewares, never its default export.
- The repository is public: no photos or texts from the old site, including in tests.
