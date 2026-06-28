# AGENTS.md

Agent instructions for this repo — a **static Astro i18n starter**: localized routing, MDX blog,
sitemap, per-locale RSS, and `hreflang`/canonical SEO, styled with Tailwind CSS 4. It is a
**template**: clone it, then adapt the locales, routes, and content to a real site. Humans and
cloud/VM agents work it together.

> **Source of truth is the code, not this file.** For any decision, read the relevant config
> (`astro.config.mjs`, `src/i18n/*`, `src/content.config.ts`) or the matching skill — and when
> still unsure, ask. Treat prose docs (this file, `README.md`) as a map, not as authority.

## Start here

1. Read this file and the relevant skill **before** changing anything (see the table below).
   Skills under `.agents/` are **not** auto-loaded — open them deliberately.
2. Make the smallest change that does the job. One logical change per commit.
3. Before pushing, the tree must be green: `pnpm run ci`.

## This is a starter — adapt, don't assume

When using this repo to scaffold a real site, **ask the user first** (don't hardcode guesses):

- Which locales, and which is the default? Should the default locale be prefixed on subpages
  (`/en/about`) or live at the root (`/about`)?
- Is Root `/` the default-locale home, or a language chooser?
- Date-based blog URLs (`/blog/YYYYMMDD-N-slug/`) or simpler slugs? Does every locale have a blog?
- The real production domain (replaces `site: 'https://example.com'` in `astro.config.mjs` and the
  apex→www rule in `public/_redirects`).

Encode those answers in `astro.config.mjs`, `public/_redirects`, and `src/i18n/slugs.ts` — the
i18n skills describe exactly how.

## Skills — read before you touch

Each skill lists the exact files to inspect first. Read the one matching your task.

| Task area                                                                   | Skill                        |
| --------------------------------------------------------------------------- | ---------------------------- |
| Locale config, home routing, `hreflang`/canonical, switcher/banner, sitemap | `.agents/i18n-core/`         |
| Route files, translated URLs, redirects, fallback rules                     | `.agents/i18n-routing/`      |
| Blog content, content schema, blog slugs, RSS feeds                         | `.agents/i18n-blog/`         |
| Mobile/iOS layout quirks (safe areas, `dvh`, input zoom, touch)             | `.agents/mobile-web-fixes/`  |
| Final gate before declaring foundation work healthy                         | `.agents/foundation-checks/` |

## Commands

```sh
pnpm install
pnpm dev          # local dev server
pnpm run ci       # format:check + lint + test + check + build — the green gate
pnpm build        # static output to dist/
pnpm preview      # serve the built site
```

Run `pnpm run ci` before every push. For foundation-touching work (i18n, routing, content
schema, SEO, deps), also run the `foundation-checks` gate and spot-check `dist/` (canonical `/`,
no `/en/` in the sitemap, per-locale RSS, no duplicate `hreflang`).

## Architecture in one screen

- **Output**: fully static (`astro build` → `dist/`), `trailingSlash: 'always'`.
- **i18n**: configured in `astro.config.mjs` (`defaultLocale`, `locales`, `routing`). The default
  locale's home is canonical at `/`; the generated `/en/` is 301'd to `/` via `public/_redirects`.
- **Shared contracts** (never duplicate these in components/templates):
  - `src/i18n/slugs.ts` — locales and section-home URLs.
  - `src/i18n/ui.ts` — localized labels, banner text, feed metadata.
  - `src/utils/i18n.ts` — fallback, canonical, absolute-URL, and SEO link helpers.
  - `src/utils/blog-slugs.ts` — date-based slug generation + duplicate detection.
  - `src/utils/blog-feed.ts` — RSS item generation.
  - `src/utils/structured-data.ts` — JSON-LD (`WebSite` / `BlogPosting`).
- **SEO head**: `BaseLayout.astro` emits canonical, `hreflang`/`x-default`, Open Graph + Twitter
  Card (per-locale `og:locale`), JSON-LD, and favicons from layout props (`ogType`, `image`,
  `publishedTime`, …). `og:url` always equals the page canonical. Default social image:
  `public/og-default.png`. `robots.txt` is generated from `site` by `src/pages/robots.txt.ts`.
- **Per-page alternates**: routes compute an `alternates` array at build time
  (`direct` / `section` / `home` fallback) and pass it to `BaseLayout`, the Language Switcher, and
  the Language Banner. `hreflang` and sitemaps only ever list actually-built URLs.
- **Tests**: Vitest covers the i18n and blog-slug helpers (`src/utils/*.test.ts`). Keep them green;
  add tests when you change a shared contract.

## Git & commits

- **Trunk-based**: commit small, green changes directly to `main`. Branch (`feat/…`, `fix/…`,
  `refactor/…`) only for large or risky work; keep branches short-lived and rebase daily.
- **Linear history**: `git pull --rebase`; never force-push shared branches.
- **Conventional Commits v1.0.0**: `type(scope): description` — `feat`, `fix`, `docs`, `refactor`,
  `chore`, etc. Imperative, lowercase, ≤72-char header.
- **Multiple agents**: one agent per workspace (clone or `git worktree`); isolate parallel work on
  its own branch; `fetch` + `rebase` before pushing; attribute agent commits with a
  `Co-Authored-By:` trailer.

## Conventions

- **Node** ≥ 22.12 (see `package.json` `engines`); **pnpm** is the package manager (pinned via
  `packageManager` in `package.json`). Use `pnpm`, never `npm`/`yarn` — only `pnpm-lock.yaml` is committed.
- Don't commit build/machine artifacts: `dist/`, `.astro/`, `node_modules/`, `.env`, `.DS_Store`.
- Don't hardcode locales or URL patterns in components — import from `src/i18n/` and the shared
  helpers in `src/utils/`.
- Stage deliberately (`git add -p`) and review `git diff --staged` before writing the message.
