# Astro I18n Blog & Content – SKILL

> **Source of truth**: `astro.config.mjs`, content collections config (`src/content/config.*`), and shared i18n helpers (`slugs.ts`). Always read these before adding or changing blog logic.

## 1. Content Collections

- Use `defineCollection` with schema including at least:
  - `title: string`
  - `description: string`
  - `pubDate: date`
  - `translationKey: string` (shared across language versions)
  - Optional: `slug: string` (for the `name` part of the URL)
- Organize content by language in folder structure, e.g.:
  - `src/content/blog/en/...`
  - `src/content/blog/it/...`[web:62]

## 2. Slug & URL Pattern

- Use one shared helper to derive blog URLs, e.g. `buildBlogSlug(post)`:
  - Input: collection entry + its locale.
  - Output: `YYYYMMDD-N-name` slug.
- Route pattern:
  - `src/pages/[lang]/blog/[...slug].astro` → `/<lang>/blog/YYYYMMDD-N-name/`.
- Never copy the slug logic into templates; call the shared helper instead.[web:99]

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
  - The label must make clear that this is **not** a direct translation.[web:107]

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
  - `x-default` pointing to default-locale home or default-locale blog index, per project decision.[web:8]
- Only actual, built URLs should appear in `hreflang` and sitemaps:
  - No links to hypothetical `/it/...` URLs when the page is not built.[web:56]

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
