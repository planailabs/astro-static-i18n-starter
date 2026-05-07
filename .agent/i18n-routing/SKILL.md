# Astro I18n Routing – SKILL

> **Source of truth**: `astro.config.mjs` and route files in `src/pages/`. For any routing decision: **read config or ask the user**.

## 1. Read Config First

- Inspect `astro.config.mjs`:
  - `i18n.defaultLocale` → main language.
  - `i18n.locales` → supported languages.
  - `i18n.routing.prefixDefaultLocale` → URL style.
  - `i18n.routing.redirectToDefaultLocale` → legacy behaviour, use carefully.[web:6]
  - `trailingSlash` → must match all generated paths.
- Determine how Root `/` is defined:
  - Dedicated default-locale home page? Language chooser? Something else?

## 2. URL Patterns (Pages)

- **Default pattern**
  - With `prefixDefaultLocale: true`:
    - Pages: `/<lang>/<slug>/` (e.g. `/en/about-us/`, `/it/chi-siamo/`).
    - Root `/` is handled separately via `src/pages/index.*`.[web:62]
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

- Use `_redirects` for static, path-based redirects only.[web:16]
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
- Construct the slug in one function (e.g. `buildBlogSlug(post)`):
  - Derive `YYYYMMDD` from `pubDate`.
  - Derive `N` from the per-day sequence or order.
  - Derive `name` from a normalized `slug` field.[web:99]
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
