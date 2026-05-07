---
name: astro-i18n-blog
description: Use before adding or changing localized blog content, content collection schema, blog slugs, translated blog routes, RSS feeds, or blog-specific fallback behavior in this starter.
---

# Astro I18n Blog & Content

> **Source of truth**: `astro.config.mjs`, `src/content.config.ts`, and shared i18n helpers. Always read these before adding or changing blog logic.

## Check These Files First

- `astro.config.mjs` for locale routing, `site`, trailing slashes, and sitemap options.
- `src/content.config.ts` for blog frontmatter schema.
- `src/content/blog/<locale>/*.mdx` for current content conventions.
- `src/i18n/slugs.ts` for supported locales and section homes.
- `src/i18n/ui.ts` for localized feed metadata and labels.
- `src/utils/blog-slugs.ts` for date, sequence, slug normalization, and duplicate detection.
- `src/utils/blog-feed.ts` for RSS item generation.
- `src/pages/[lang]/blog/index.astro` for blog listing behavior.
- `src/pages/[lang]/blog/[...slug].astro` for post routes and translation alternates.
- `src/pages/[lang]/rss.xml.ts` before changing feed behavior.
- `src/utils/*.test.ts` for the expected utility contracts.

## 1. Content Collections

- Use `defineCollection` with schema including at least:
  - `title: string`
  - `description: string`
  - `pubDate: date`
  - `translationKey: string` (shared across language versions)
  - Optional: `slugBase: string` (for the name part of the URL)
  - Optional: `sequence: positive integer` (for explicit same-day ordering)
  - Optional: `updatedDate`, `tags`, `draft`, and `canonical`
- Organize content by language in folder structure, e.g.:
  - `src/content/blog/en/...`
  - `src/content/blog/de/...`

## 2. Slug & URL Pattern

- Use shared helpers in `src/utils/blog-slugs.ts` to derive blog URLs:
  - Input: collection entry + its locale.
  - Output: `YYYYMMDD-N-name` slug.
  - `createBlogSlugLookup(posts)` must be used when rendering lists/routes so same-day sequence numbers and duplicate detection are applied consistently.
- Route pattern:
  - `src/pages/[lang]/blog/[...slug].astro` → `/<lang>/blog/YYYYMMDD-N-name/`.
- Never copy the slug logic into templates; call the shared helper instead.

## 3. Building getStaticPaths

- In `getStaticPaths()` for blog routes:
  - Load all blog posts via `getCollection('blog')`.
  - For each post:
    - Get its locale from the ID or a dedicated `lang` field.
    - Compute its URL via `buildBlogSlug` and `lang`.
    - Find its translated twin(s) by matching `translationKey` and locale.
    - For each supported target locale, compute an `Alternate` object:
      - If twin exists → `fallbackType = 'direct'`, `url = twin URL`.
      - Else if section home (blog index) exists for that locale → `fallbackType = 'section'`.
      - Else → `fallbackType = 'home'`.
  - Pass `alternates` and `section = 'blog'` via `props` into the page.

## 4. Blog Index / Section Home

- Each language should have a **blog index** page where appropriate:
  - Example routes: `/en/blog/`, `/it/blog/`.
- These pages must be registered in the central `sectionHomeMap['blog'][lang]`.
- If a locale intentionally has no blog section, set the fallback to `home` for that locale.

## 5. Language Switcher Behaviour (Blog)

- On blog posts and blog index pages, the Language Switcher should:
  - Use the `alternates` array provided by the blog routes.
  - For labels, follow the generic rules from the core SKILL:
    - `direct` → locale label only.
    - `section` → locale label + `(blog)` (localized label).
    - `home` → locale label + `(home)` / localized variant.
- When linking to `section` or `home` fallback:
  - The label must make clear that this is **not** a direct translation.

## 6. Banner Behaviour (Blog)

- Banner uses the same `alternates` data as the Language Switcher.
- On blog pages:
  - `direct`: "This article is available in {Lang}." / "Switch to {Lang} version".
  - `section`: "This article is not available in {Lang}." / "Go to {Lang} blog".
  - `home`: "This article is not available in {Lang}." / "Go to {Lang} home page".
- The banner visibility and storage rules (session-based dismissal, use of `navigator.language`) are defined in the core SKILL and reused here.

## 7. SEO & hreflang for Blog

- For each blog post, `BaseLayout` should receive `alternates` and render:
  - One `<link rel="alternate" hreflang="...">` per locale.
  - `x-default` pointing to the default-locale alternate for the current page when available.
- Only actual, built URLs should appear in `hreflang` and sitemaps:
  - No links to hypothetical locale URLs when the page is not built.

## 8. Adding New Locales

- When adding a new locale for blog content:
  - Extend `locales` in `astro.config.mjs`.
  - Add translated content files with matching `translationKey`.
  - Update `sectionHomeMap['blog'][newLocale]` with the blog index URL.
  - Rebuild to ensure:
    - Routes are generated.
    - `alternates` correctly mark `direct`/`section`/`home`.

## 9. When Creating New Sites

- Ask the user:
  - Whether they want date-based URLs (`YYYYMMDD-N-name`) or simpler slugs.
  - If blog sections exist for all locales or only a subset.
- Implement a minimal `blog-slugs.ts` helper and a consistent `translationKey` convention from day one.
