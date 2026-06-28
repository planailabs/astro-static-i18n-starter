---
name: foundation-checks
description: Use before declaring this Astro i18n starter healthy, before merging dependency/tooling changes, or after touching i18n URLs, slugs, content schema, RSS feeds, SEO tags, or project skills.
---

# Foundation Checks

Run this skill as a final gate for foundation work in this starter.

## Check These Files First

- `package.json` and `pnpm-lock.yaml` for scripts, dependencies, and engines; `pnpm-workspace.yaml` for dependency `overrides` and allowed build scripts.
- `astro.config.mjs` for `site`, i18n routing, sitemap, Tailwind, MDX, and compression.
- `tsconfig.json`, `eslint.config.js`, and `.prettierrc` for validation behavior.
- `src/content.config.ts` and `src/content/blog/**` for content schema and sample frontmatter.
- `src/i18n/slugs.ts`, `src/i18n/ui.ts` (incl. `siteName`/`ogLocale`), `src/utils/i18n.ts`, `src/utils/blog-slugs.ts`, `src/utils/blog-feed.ts`, and `src/utils/structured-data.ts` for shared contracts.
- `src/layouts/BaseLayout.astro`, `src/components/LanguageSwitcher.astro`, and `src/components/LanguageBanner.astro` for generated head tags (canonical, `hreflang`, Open Graph, Twitter, JSON-LD, favicons) and locale UI.
- `src/pages/index.astro`, `src/pages/[lang]/index.astro`, `src/pages/[lang]/blog/index.astro`, `src/pages/[lang]/blog/[...slug].astro`, `src/pages/[lang]/rss.xml.ts`, `src/pages/robots.txt.ts`, and `src/pages/404.astro` for static route output.
- `public/_redirects`, `public/_headers`, and `public/og-default.png` for deploy-level redirects, response headers, and the default social image.
- `.agents/*/SKILL.md` when reusable agent guidance changes.

## Required Commands

Run these from the repo root:

```sh
pnpm run format:check
pnpm run lint
pnpm run test
pnpm run check
pnpm run build
pnpm audit --audit-level=moderate
```

Expected result:

- `lint`: exits 0 with no ESLint errors.
- `format:check`: exits 0 with all files matching Prettier.
- `test`: exits 0 with all Vitest tests passing.
- `check`: exits 0 with no Astro/TypeScript errors.
- `build`: exits 0 and generates `/`, `/de/`, localized blog routes, localized RSS feeds, and sitemap files.
- `audit`: exits 0 with no moderate-or-higher vulnerabilities.

## Build Artifact Spot Checks

After `pnpm run build`, inspect generated files rather than assuming:

```sh
rg -n "canonical|hreflang|application/rss\\+xml" dist -g "*.html"
rg -n "<loc>|xhtml:link" dist/sitemap-0.xml
rg -no 'og:[a-z:_]*|article:[a-z_]*|twitter:card' dist/de/blog/*/index.html
rg -n 'BlogPosting|"inLanguage"' dist -g "*.html"
cat dist/robots.txt
find dist -maxdepth 4 -type f | sort
```

Confirm:

- `/` is the canonical English home.
- `/en/` is not listed in `dist/sitemap-0.xml`.
- No page emits duplicate `hreflang` entries for the same locale.
- Blog posts link to their direct translated alternate when it exists.
- `dist/en/rss.xml` and `dist/de/rss.xml` exist and point to generated post URLs.
- `og:locale`/`og:locale:alternate` flip per locale (e.g. `de_DE` + alternate `en_US` on a DE post); `og:url` equals the page canonical.
- Posts emit `og:type=article` + `article:published_time` and a `BlogPosting` JSON-LD block; pages/listings emit `og:type=website` and no `article:*` tags.
- `dist/robots.txt`, `dist/404.html`, `dist/og-default.png`, and `dist/apple-touch-icon.png` exist; `robots.txt` `Sitemap:` is an absolute URL to `sitemap-index.xml`.
