---
name: foundation-checks
description: Use before declaring this Astro i18n starter healthy, before merging dependency/tooling changes, or after touching i18n URLs, slugs, content schema, RSS feeds, SEO tags, or project skills.
---

# Foundation Checks

Run this skill as a final gate for foundation work in this starter.

## Check These Files First

- `package.json` and `package-lock.json` for scripts, dependencies, engines, and overrides.
- `astro.config.mjs` for `site`, i18n routing, sitemap, Tailwind, MDX, and compression.
- `tsconfig.json`, `eslint.config.js`, and `.prettierrc` for validation behavior.
- `src/content.config.ts` and `src/content/blog/**` for content schema and sample frontmatter.
- `src/i18n/slugs.ts`, `src/i18n/ui.ts`, `src/utils/i18n.ts`, `src/utils/blog-slugs.ts`, and `src/utils/blog-feed.ts` for shared contracts.
- `src/layouts/BaseLayout.astro`, `src/components/LanguageSwitcher.astro`, and `src/components/LanguageBanner.astro` for generated head tags and locale UI.
- `src/pages/index.astro`, `src/pages/[lang]/index.astro`, `src/pages/[lang]/blog/index.astro`, `src/pages/[lang]/blog/[...slug].astro`, and `src/pages/[lang]/rss.xml.ts` for static route output.
- `.agents/*/SKILL.md` when reusable agent guidance changes.

## Required Commands

Run these from the repo root:

```sh
npm run format:check
npm run lint
npm run test
npm run check
npm run build
npm audit --audit-level=moderate
```

Expected result:

- `lint`: exits 0 with no ESLint errors.
- `format:check`: exits 0 with all files matching Prettier.
- `test`: exits 0 with all Vitest tests passing.
- `check`: exits 0 with no Astro/TypeScript errors.
- `build`: exits 0 and generates `/`, `/de/`, localized blog routes, localized RSS feeds, and sitemap files.
- `audit`: exits 0 with no moderate-or-higher vulnerabilities.

## Build Artifact Spot Checks

After `npm run build`, inspect generated files rather than assuming:

```sh
rg -n "canonical|hreflang|application/rss\\+xml" dist -g "*.html"
rg -n "<loc>|xhtml:link" dist/sitemap-0.xml
find dist -maxdepth 4 -type f | sort
```

Confirm:

- `/` is the canonical English home.
- `/en/` is not listed in `dist/sitemap-0.xml`.
- No page emits duplicate `hreflang` entries for the same locale.
- Blog posts link to their direct translated alternate when it exists.
- `dist/en/rss.xml` and `dist/de/rss.xml` exist and point to generated post URLs.
