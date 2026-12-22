# CLAUDE.md

Read-only, four-language guide to Velvento, rebuilt from a static 2007 site.

## Commands

`npm run typecheck`, `npm run lint`, `npm test`, then `npm run build` and `npm run test:e2e`.
One test file: `npx vitest run tests/unit/html.test.ts`.
`npm run import -- <old site folder> [--blob] [--dry-run]` is safe to repeat.
Test database migrations: set `PRISMA_ENV=test` before `npx prisma migrate deploy`.
`npm start` runs the compiled `dist/`: after editing views or styles, build and restart it.

## How it fits together

`scripts/import/` parses the old folder into one tree of pages (`Page`, `PageTranslation`, `Image`,
`PageImage`). `src/services/content.ts` reads the tree, `src/views/` renders it, `src/create-app.ts`
routes `/<locale>/<slug>/...`. A missing translation falls back to Greek. UI strings are in
`src/i18n.ts`.

## Departures from the global defaults

- **No Vue or Nuxt** (Chris, 2026-12-22): Express renders HTML from `src/views/`.
- **No CSRF protection:** no request changes anything. Add it with the first one that does.
- **Rate limit in memory**, no Redis: each Vercel instance counts separately (accepted risk).

## Things that are easy to break

- Views use the `html` tag from `src/views/html.ts`, which escapes values. Quote every attribute.
  `raw()` is only for fixed markup and page bodies cleaned by `scripts/import/html.ts`.
- Some old pages keep their text in several `class="txt"` blocks (one per photo). The import joins
  them; never read only the first.
- Tailwind scans only `src/views` and `src/assets`. The browser script is `src/client/photos.ts`,
  compiled to `public/js/`; the CSP allows no inline scripts.
- Link hover is one unlayered rule in `src/styles/main.css` (dark blue on a pale patch, no
  underline); the middle column (`.item-menu`) turns white. Light areas carry `on-light` so the
  focus ring is dark there.
- The copyright line is in the left column on content pages (`groupMenu`), and in the layout's footer
  on the start and error pages (`footer: false` turns that one off).
- Tests empty the database the client connects to; `assertTestDatabase` requires a `_test` name.
- `src/server.ts` must stay the only Vercel entry candidate that imports express.
- Files generated during the build (`public/css`, `public/js`) reach Vercel only through
  `includeFiles` in `vercel.json`. Committed files such as `public/img` are served as usual.
- Import helmet's named middlewares, never its default export.
- The repository is public: no photos or texts from the old site, including in tests.
