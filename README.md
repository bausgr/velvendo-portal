# Velvendo portal

A four-language (el, en, fr, de) guide to Velvento, Kozani, rebuilt from a 2007 CD-ROM site.

Express 5 and TypeScript render the pages; PostgreSQL (Prisma 7) holds the texts and photo addresses.
Photos and texts are not in this repository.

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

`npm run dev` restarts the server on changes; run `npm run build` again after changing styles or
`src/client/`.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

Tests empty and refill the test database. `test:e2e` needs a build first
(`npx playwright install chromium` once).

Design and plan: `docs/superpowers/`. Deployment: `docs/DEPLOY.md`.
