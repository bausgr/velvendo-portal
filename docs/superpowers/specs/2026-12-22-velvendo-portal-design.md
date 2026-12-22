# Velvendo portal: design

Date: 2026-12-22. Status: approved by Chris on 2026-12-22.

## Intent

Rebuild the 2007 CD/kiosk guide to Velvento as a public website in the current stack, keeping its look, with all content in PostgreSQL in four languages (el, en, fr, de).

**Goals**
- The old layout, colours and round icons, working from phone to desktop.
- Every page, text and photo link from the old site in the database.
- A repeatable import from the legacy folder, with a report of what was imported and hidden.

**Not in scope:** admin panel, accounts, search, contact form, new content, upscaled photos, offline or kiosk mode (no 300-second return).

## Approaches considered

- **One content tree (chosen):** every old page is a `Page`. Imports automatically.
- **A table per kind (person, church, winery):** better for filtering or maps, but the texts in four languages would have to be split into fields.

## Stack and location

Changed by Chris on 2026-12-22, replacing Nuxt and Vue: **no Vue**. Express 5 and plain TypeScript (strict), server-rendered HTML from template functions that escape by default, one small browser script for the photo arrows, Tailwind CSS v4, Prisma 7, Zod, helmet, express-rate-limit, Vitest, Supertest, Playwright, on Vercel. Fonts: Alegreya from Google Fonts.

New project in `C:\Claude Code\Velvendo-portal` with its own public GitHub repository. The legacy folder is only read. This document moves to the new project.

## Database

Local PostgreSQL 18, database `velvendo` (tests: `velvendo_test`). Chris maintains `.env` and `.env.test`.

| Table | Fields |
|-------|--------|
| `Page` | id, parentId, slug (unique among siblings), sortOrder, isVisible, legacyName (unique) |
| `PageTranslation` | pageId, locale, title, body (may be empty); unique (pageId, locale) |
| `Image` | id, fileName (unique), url, width, height |
| `PageImage` | pageId, imageId, position |

The eight sections are the root pages. A page holds zero or more photos in slideshow order.

## Import

A script reads the legacy folder (`gr` becomes `el`) and can be re-run without creating duplicates.

- **Tree:** from the filenames. `pol-<group>-<item>` belongs under `politismos-<group>`.
- **Titles and order:** from the old menus, per language. Section names come from a small hand-checked table, because some old ones mix Greek and Latin letters or are untranslated.
- **Body:** the `.txt` block, reduced to `p`, `br` and `strong`. Nothing else is allowed through, so rendering it with `v-html` is safe.
- **Images:** slideshow and main photo, without the `sample_image` placeholders. The eight section banners count as their section page's photo.
- **Visibility:** a page is visible if it has text, a real photo or a visible child. The others stay in the database, hidden in all languages.
- **Report:** counts per language, hidden pages, missing files.

## Photos

Never committed. Locally the import copies them to a gitignored folder and stores relative URLs. For Preview and Production Chris runs the import with the Blob option, which uploads them and stores Blob URLs. They are shown at their true size or smaller (400 px longest side), never stretched.

## Site

- `/` is the language choice, as now. Pages live at `/<locale>/<section>/<group>/<item>`, using the old transliterated names.
- **Desktop:** logo and eight round icons on top; subsection column; item column; photo with "more photos" arrows and text; section name set vertically at the right.
- **Phone:** icons in a 4 by 2 grid, the two menu columns stacked above the content, section name as a heading.
- Icons are redrawn as SVG and labels are real text, so they translate (the old ones are Greek pictures). Section banners are used as they are, Greek word included.
- Accessibility WCAG 2.2 AA: keyboard use, visible focus, alt text from the page title, and slightly darker shades where the old colours lack contrast.
- SEO: server rendering, per-language titles, `hreflang`, sitemap.

**Static HTML mockups come first** (a section page and an item page, desktop and phone). Backend work starts after you approve them.

## Server and hosting

- Read-only routes, input checked with Zod. Pages carry `Cache-Control: s-maxage=3600`, so Vercel's CDN caches them and content changes appear without a redeploy.
- Pooled database connection at runtime, direct for migrations. Preview and Production have separate databases. Chris runs migrations and imports there.

## My calls, please check

- **Rate limit:** in memory, no Redis. Accepted risk: each Vercel instance counts separately.
- **No CSRF protection:** the site has no request that changes anything. This departs from the global rule and is recorded in the project's CLAUDE.md.
- **Repository content:** no photos or texts are committed, only code and the redrawn icons. Tests use invented content.

## Left to the builder

Component breakdown, colour values taken from the old images, cache duration, report format.
