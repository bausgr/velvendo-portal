# Velvendo portal

A four-language (el, en, fr, de) guide to Velvento, Kozani, rebuilt from a 2007 CD-ROM site.

Express 5 and plain TypeScript render the pages; PostgreSQL (Prisma 7) holds the texts and photo
addresses; Tailwind CSS styles them. Photos and texts are not in this repository: they are imported
from the old site's folder.

## What it does

- A start page to pick the language, then eight sections with their subsections and pages.
- Photo pages with previous/next arrows. Without JavaScript the first photo still shows.
- Switching language keeps the current page.
- Per-page title and description, canonical and language links, `/sitemap.xml`, `/robots.txt`.
- Keyboard use and accessibility checks (axe) on the main page types; works from 375 px wide.
- Read-only: no accounts, forms or admin panel.

## Run it locally

Needs Node 22 and PostgreSQL. Copy `.env.example` to `.env`, and to `.env.test` pointing at a second,
disposable database whose name ends in `_test`.

```powershell
npm install
npx prisma migrate deploy
$env:PRISMA_ENV = 'test'; npx prisma migrate deploy; Remove-Item Env:PRISMA_ENV   # test database
npm run import -- "C:\path\to\old-site"
npm run build
npm start
```

The site is then on http://localhost:3000.

`npm run dev` restarts the server on source changes. Run `npm run build` again after changing styles,
classes or `src/client/`.

The import is safe to repeat. It writes `import-report.md`, which lists hidden pages, missing images
and pages whose text came out empty. Add `--dry-run` to see the report without writing anything.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Both test commands empty and refill the test database. The browser tests need the build first, and
`npx playwright install chromium` once.

## Where things are

| Folder | Contents |
|---|---|
| `src/` | server (`create-app.ts`), pages (`views/`), photo arrows (`client/`), styles |
| `scripts/import/` | reads the old site into the database and stores the photos |
| `prisma/` | schema and migrations |
| `tests/` | unit, integration and browser tests |
| `docs/` | deployment steps (`DEPLOY.md`), design and plan (`superpowers/`) |

Live at https://velvendo-portal.vercel.app. See `docs/DEPLOY.md` for how it is deployed and updated.

© 2026 by Chris Vasdaris
