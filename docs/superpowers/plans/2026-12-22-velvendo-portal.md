# Velvendo Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public, four-language Nuxt version of the 2007 Velvento guide, faithful to its look, with all content in PostgreSQL.

**Architecture:** A re-runnable script parses the legacy folder into one content tree in PostgreSQL. A read-only Nuxt app renders that tree. Photos sit on local disk in development and in Vercel Blob when deployed.

**Tech Stack:** Nuxt 4, Vue 3, TypeScript strict, Tailwind CSS v4, `@nuxtjs/i18n`, Prisma 7 (`@prisma/adapter-pg`), Zod, nuxt-security, `@vercel/blob`, Vitest, Playwright. Copy the setup patterns (including the Prisma `__dirname` patch) from `C:\Claude Code\Aiani-portal`.

**Spec:** `docs/superpowers/specs/2026-12-22-velvendo-portal-design.md`

## Global Constraints

- Project: `C:\Claude Code\Velvendo-portal`. Legacy folder `C:\Claude Code\Velvendo` is only read.
- Node `22.x` in `engines` and `.nvmrc` (Chris's choice; Node 22 reaches end of life in April 2027); commit `package-lock.json`.
- Fonts: Alegreya everywhere (titles, body, links and controls), with the Greek subset, via `@nuxt/fonts`. The logo wordmark is live text beside the town photo.
- The header language switcher shows inline SVG flags (el, UK for en, fr, de), each with the language name as its accessible label.
- To show Chris a page, open it in Chrome with `Start-Process chrome`, not in the in-app browser pane.
- Locales `el`, `en`, `fr`, `de`; legacy folder `gr` is `el`.
- The public repository holds no photos and no legacy texts, including in tests and mockups. Test fixtures use invented content.
- Photos are shown at true size or smaller.
- WCAG 2.2 AA. No `v-html` except the importer-sanitized body.
- Never read `.env*` (except `.env.example`). Chris maintains `.env` and `.env.test`.
- No Redis. In-memory rate limit. CSRF off (no state-changing routes).
- Commits, pushes, `prisma migrate` and deploys need Chris's approval. Feature branch: `feature/portal`.

## Review Focus

1. Unknown locale or path gives a 404, never a 500 (Task 6).
2. A hidden page requested by its address gives a 404 and appears in no menu (Task 6).
3. Photo names with spaces or odd case (`1 .JPG`) are copied, encoded and displayed (Tasks 4, 5).
4. Running the import twice, or after a page lost a photo, leaves no duplicates or stale links (Task 5).
5. A missing title or body in one language falls back to Greek (Task 6).

## Before Task 2 (Chris)

- Create the two databases, each command on its own:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres velvendo
```

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres velvendo_test
```

- After Task 2, fill `.env` and `.env.test` from `.env.example` (`DATABASE_URL`, `DIRECT_URL`, `SITE_URL`).

---

### Task 1: Static mockups (approval gate)

**Files:** Create `design/mockups/section.html`, `item.html`, `language.html` (gitignored: they use real photos and text).

**Produces:** colour values, breakpoints and layout that Task 7 converts to Vue.

- [x] Read the colours from the legacy GIFs and `style.css`; use the `ui-ux-pro-max` skill for responsive and accessibility rules, not for a new style.
- [x] Build the three pages in HTML + Tailwind, with the eight icons redrawn as inline SVG (generator: `design/build-mockups.mjs`).
- [ ] Screenshot each at 375, 768 and 1280 px; check no horizontal scroll, visible focus and text contrast of at least 4.5:1. (Screenshots, scroll and 44 px targets checked; focus and contrast are covered by the axe tests in Task 8.)
- [x] **Stop. Chris approves the mockups before Task 2.** (Approved 2026-12-22.) `design/` stays gitignored: the generator holds legacy menu texts.

### Task 2: Scaffold and schema

**Files:** Create `package.json`, `nuxt.config.ts`, `prisma.config.ts`, `prisma/schema.prisma`, `server/utils/prisma.ts`, `shared/locales.ts`, `vitest.config.ts`, `.env.example`, `.gitignore` (adds `public/photos/`, `generated/`, `design/mockups/`, `import-report.md`), `.gitattributes`, `CLAUDE.md`. Move the spec and this plan into `docs/superpowers/`. Test `tests/integration/schema.test.ts`.

**Produces:**
- `shared/locales.ts`: `export const LOCALES = ['el','en','fr','de'] as const; export type Locale = (typeof LOCALES)[number]`
- `server/utils/prisma.ts`: `export const prisma: PrismaClient`
- Models (cuid ids):
  - `Page { id, parentId?, slug, sortOrder Int, isVisible Boolean, legacyName @unique, @@unique([parentId, slug]) }`
  - `PageTranslation { pageId, locale, title, body @default(""), @@id([pageId, locale]) }`
  - `Image { id, fileName @unique, url, width Int, height Int }`
  - `PageImage { pageId, imageId, position Int, @@id([pageId, imageId]) }`
  - Relations cascade on delete.

- [ ] Set up git with the `project-git-setup` skill and create `feature/portal`.
- [ ] Scaffold with the versions in Aiani-portal's `package.json`; check current docs for anything that differs.
- [ ] Failing test `rejects a second translation for the same page and locale`: `await expect(createTwice()).rejects.toThrow()`
- [ ] Add the schema, create the `init` migration (ask first), apply it to both databases.
- [ ] `npx vitest run tests/integration/schema.test.ts` passes. Commit.

### Task 3: Legacy tree and text parser

**Files:** Create `scripts/import/tree.ts`, `scripts/import/html.ts`, `scripts/import/sections.ts`. Test `tests/unit/import-tree.test.ts`, `import-html.test.ts`.

**Produces:**
- `parentOf(name: string, all: Set<string>): string | null`
- `slugOf(name: string, parent: string | null): string`
- `cleanBody(html: string): string`: keeps only `p`, `br`, `strong`, drops all attributes and comments, empty result is `''`
- `extractBody(page: string): string`: the `.txt` block
- `extractMenu(page: string): { name: string; title: string }[]`: left and middle column entries in order, including the selected item
- `SECTION_TITLES: Record<string, Record<Locale, string>>`, keys in menu order: `proistorikoi_xronoi, politismos, ekklisies, ktiria, laografiko_mouseio, proionta, fisi, monopatia`

- [ ] Failing tests:

```ts
expect(parentOf('politismos', all)).toBeNull()
expect(parentOf('pol-grammata-kleanthis', all)).toBe('politismos-grammata')
expect(parentOf('fisi-faraggi-fyta_dentra', all)).toBe('fisi-faraggi')
expect(parentOf('ktiria-gymnasio', all)).toBe('ktiria')
expect(slugOf('pol-grammata-kleanthis', 'politismos-grammata')).toBe('kleanthis')
expect(cleanBody('<p class="x">a<script>b()</script><a href="y">c</a><br /></p><!-- d -->')).toBe('<p>ac<br></p>')
expect(cleanBody('<p>&nbsp;</p>')).toBe('')
```

- [ ] Run, see them fail, implement, see them pass. Commit.

### Task 4: Parse the whole site

**Files:** Create `scripts/import/parse.ts`, `scripts/import/images.ts`. Test `tests/unit/import-parse.test.ts` with an invented mini site in `tests/fixtures/legacy/`.

**Consumes:** Task 3.

**Produces:**
- `interface LegacyPage { name: string; parent: string | null; slug: string; order: number; titles: Record<Locale,string>; bodies: Record<Locale,string>; images: string[]; visible: boolean }`
- `parseSite(root: string): Promise<{ pages: LegacyPage[]; missingImages: string[]; warnings: string[] }>`
- `jpegSize(buf: Buffer): { width: number; height: number }`

Rules: `order` comes from the Greek menus; `images` are file names from the main photo then the slideshow options, without duplicates or `sample_*`; a section page also takes its banner `<section>.gif`; file names are matched ignoring case and returned as on disk; `visible` = has a body, a photo or a visible child. GIF banners need their size read too.

- [ ] Failing tests: `orders siblings as in the Greek menu`, `skips sample placeholders`, `matches 95.JPG to 95.jpg`, `keeps a name with a space ("1 .JPG")`, `hides an empty leaf but keeps its parent with a visible sibling`, `reports a missing image`.
- [ ] Implement, pass, commit.
- [ ] Run `parseSite` on the real folder: expect 109 pages. Review the warnings with Chris if any title is missing.

### Task 5: Write to the database and photo storage

**Files:** Create `scripts/import/save.ts`, `storage.ts`, `report.ts`, `run.ts`. Test `tests/integration/import-save.test.ts`. Modify `package.json` (`"import": "tsx scripts/import/run.ts"`).

**Consumes:** `parseSite`, `prisma`.

**Produces:**
- `type Store = (absPath: string, fileName: string) => Promise<string>` (returns the URL)
- `localStore: Store` copies to `public/photos/` and returns `/photos/<encodeURIComponent(fileName)>`; `blobStore: Store` uses `put` from `@vercel/blob`
- `saveSite(site, root: string, store: Store): Promise<{ pages: number; images: number; hidden: string[] }>`
- `npm run import -- <legacyDir> [--blob] [--dry-run]` writes `import-report.md`

Upsert pages by `legacyName` and images by `fileName`; replace each page's `PageImage` rows; delete pages no longer in the source. An image already stored with a Blob URL is not uploaded again.

- [ ] Failing tests: `importing twice gives the same row counts`, `a removed photo is unlinked`, `local URL encodes spaces` (`/photos/1%20.JPG`).
- [ ] Implement, pass, commit.
- [ ] `npm run import -- "C:\Claude Code\Velvendo" --dry-run`, then without it; show Chris the report.

### Task 6: Content service and API

**Files:** Create `server/services/content.ts`, `server/api/page.get.ts`, `shared/types.ts`. Test `tests/integration/content.test.ts`, `api-page.test.ts`.

**Produces:**
- `interface NavItem { title: string; path: string; current: boolean }`
- `interface PageView { title: string; body: string; images: { url: string; width: number; height: number }[]; sectionSlug: string; sections: NavItem[]; groups: NavItem[]; items: NavItem[] }`
- `getPage(locale: Locale, slugs: string[]): Promise<PageView | null>`
- `GET /api/page?locale=el&path=politismos/grammata/kleanthis` → `PageView`; Zod: `locale` in `LOCALES`, `path` matches `^[a-z_]+(/[a-z_]+){0,2}$`; invalid or unknown → 404

`groups` are the section's visible children; `items` are the visible children of the current group. Cache query results with `defineCachedFunction` (maxAge 3600), not rendered HTML, so CSP nonces stay per request.

- [ ] Failing tests: `returns menus with the current entry marked`, `falls back to Greek when the English body is empty`, `returns null for a hidden page`, `unknown locale is 404`, `path with ".." is 404`.
- [ ] Implement, pass, commit.

### Task 7: Pages and components

**Files:** Create `app/pages/index.vue` (language choice), `app/pages/[section]/[[group]]/[[item]].vue` or a catch-all `[...slug].vue`, `app/components/SectionNav.vue`, `SubMenu.vue`, `PhotoViewer.vue`, `app/assets/css/main.css`, `i18n/locales/{el,en,fr,de}.json`, `public/icons/`. Test `tests/unit/photo-viewer.test.ts`.

**Consumes:** `PageView`, the approved mockups. Use the `vue-development:vue-development` skill.

**Produces:** `PhotoViewer` props `{ images: PageView['images']; alt: string }`.

i18n `strategy: 'prefix'`, `detectBrowserLanguage: false`; `/` is not redirected (it is the language choice).

- [ ] Failing tests: `next wraps from the last photo to the first`, `previous wraps from the first to the last`, `shows no arrows for one photo`, `renders nothing for no photos`.
- [ ] Implement the components; arrows are buttons with translated labels.
- [ ] Pass, compare screenshots with the mockups at 375 and 1280 px, commit.

### Task 8: SEO, security and end-to-end tests

**Files:** Create `server/routes/sitemap.xml.ts`, `robots.txt.ts`, `playwright.config.ts`, `tests/e2e/public.spec.ts`, `a11y.spec.ts`, `seed.ts`. Modify `nuxt.config.ts`.

Security: nuxt-security with `csrf: false`, rate limiter 150 requests per 5 minutes (`lruCache`), `img-src` adds `https://*.public.blob.vercel-storage.com`. Per-locale titles, `hreflang` and canonical from `SITE_URL`; the sitemap lists visible pages only.

- [ ] Failing e2e tests: `pick a language and reach an item page`, `switching language keeps the page`, `hidden page is 404`, `sitemap omits hidden pages`, `axe finds no violations` (language, section and item pages), `no horizontal scroll at 375 px`.
- [ ] Implement, pass, commit.

### Task 9: Verify, review, document

**Files:** Create `README.md`, `docs/DEPLOY.md` (database setup, migrate, `import --blob`, variables). Modify `CLAUDE.md` (commands, the CSRF and rate-limit deviations).

- [ ] Subagent (haiku): typecheck, lint, tests, build; `npm audit`.
- [ ] `security-reviewer` and `qa-agent` in parallel; report to Chris; fix only what he approves.
- [ ] Commit, push and open a pull request (ask first). Vercel setup follows with the `vercel-deploy` skill as a separate step.
