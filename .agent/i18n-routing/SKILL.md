---
name: astro-i18n-routing
description: Use before changing route files, translated URL mappings, default-locale root behavior, Cloudflare redirects, or fallback routing rules in this Astro i18n starter.
---

# Astro I18n Routing

> **Source of truth**: `astro.config.mjs` and route files in `src/pages/`. For any routing decision: **read config or ask the user**.

## 1. Check These Files First

- `astro.config.mjs`:
  - `i18n.defaultLocale` → main language.
  - `i18n.locales` → supported languages.
  - `i18n.routing.prefixDefaultLocale` → URL style.
  - `i18n.routing.redirectToDefaultLocale` → root redirect behavior.
  - `trailingSlash` → must match all generated paths.
- `public/_redirects` for deploy-level canonical redirects such as `/en/ / 301`.
- `src/i18n/slugs.ts` for section home URLs and supported locales.
- `src/utils/i18n.ts` for default home fallback, canonical paths, alternates, and SEO links.
- `src/pages/index.astro` for root `/`.
- `src/pages/[lang]/index.astro` for localized home routes.
- `src/pages/[lang]/blog/index.astro`, `src/pages/[lang]/blog/[...slug].astro`, and `src/pages/[lang]/rss.xml.ts` for localized blog and feed routes.
- `src/utils/blog-slugs.ts` before changing date-based blog route shape.
- Determine how Root `/` is defined:
  - Dedicated default-locale home page? Language chooser? Something else?

## 2. URL Patterns (Pages)

- **Default pattern**
  - With `prefixDefaultLocale: true`:
    - Pages: `/<lang>/<slug>/` (e.g. `/en/about-us/`, `/it/chi-siamo/`).
    - Root `/` is handled separately via `src/pages/index.*`.
  - With `prefixDefaultLocale: false`:
    - Default locale: `/<slug>/`.
    - Other locales: `/<lang>/<slug>/`.

- **Translated slugs**
  - Use a central mapping (e.g. `pageSlugMap[pageKey][lang]`) instead of per-file folder naming.
  - Implement translated routes via `getStaticPaths()` and a catch-all route, e.g.:
    - `src/pages/[lang]/[...slug].astro`.

- **Deep links and sections**
  - Each route should know its `SectionKey` (e.g. `blog`, `services`).
  - Section homes per locale are defined in one place (e.g. `sectionHomeMap`).

## 3. Root `/` and Prefixed Home

- There must be **one canonical** default-locale homepage.
- Common pattern:
  - `src/pages/index.astro` → `/` (default-locale home).
  - `src/pages/<defaultLocale>/index.astro` may exist but **must** redirect to `/` via `_redirects`.
- Never expose both `/` and `/defaultLocale/` with the same content.

## 4. Cloudflare `_redirects` (Pages)

- Use `_redirects` for static, path-based redirects only.
- Typical rules:
  - Apex → www:
    - `https://example.com/*    https://www.example.com/:splat    301`
  - Default-locale prefix home → root:
    - `/en/    /    301`
  - Legacy paths → new paths:
    - `/old-url    /en/new-url    301`
- Do **not** use `_redirects` for language negotiation; that belongs in banner logic, not hard redirects.

## 5. Alternates per Page

- Every route should compute an `alternates` array in `getStaticPaths()` (or equivalent):
  - One entry per locale:
    - `lang`: the locale code.
    - `url`: target URL in that locale.
    - `fallbackType`: `"direct" | "section" | "home"`.
    - Optional: `section`: the `SectionKey`.
- This `alternates` array is passed down to:
  - Layouts (for `hreflang` and canonical logic).
  - Language Switcher component.
  - Language Banner component.

## 6. Blog URL Pattern (Example)

- For date-based blogs, use a consistent pattern:
  - `/en/blog/YYYYMMDD-N-name/` and `/it/blog/YYYYMMDD-N-name/`.
- Construct the slug through `src/utils/blog-slugs.ts`:
  - Derive `YYYYMMDD` from `pubDate`.
  - Derive `N` from explicit `sequence` or deterministic same-day order.
  - Derive `name` from normalized `slugBase` or filename.
- Never hardcode this pattern in multiple places; use a shared helper.

## 7. Fallback Rules (Routing-level)

- Fallback depends on route type and locale:
  - If a translated page exists → use its specific URL.
  - Else if a section home exists in target locale → use that.
  - Else → use target locale home.
- Implement these decisions at **build time** when constructing `alternates`, not dynamically on the client.

## 8. When Adding New Locales

- Procedure:
  - Add locale code to `i18n.locales` in `astro.config.mjs`.
  - Add labels and slug entries in `slugs.ts` (pages + sections).
  - Add translations/entries in content collections.
  - Rebuild and confirm:
    - Routes are generated for the new locale.
    - `alternates` include the new locale with correct `fallbackType`s.

## 9. When Creating New Sites

- Ask the user:
  - How URLs should look (with or without date segments, locale prefixes, etc.).
  - Which locale is default and whether it should have a prefix on subpages.
- Generate or update `astro.config.mjs`, `_redirects`, and routing helper files accordingly.
