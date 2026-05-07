---
name: astro-i18n-core
description: Use before changing Astro locale configuration, home routing, hreflang/canonical tags, language switcher behavior, language banner behavior, or sitemap i18n behavior in this starter.
---

# Astro I18n Core

> Source of truth is always the **actual project config**: `astro.config.mjs`, `_redirects`, `slugs.ts`, content collections. When in doubt: **read config or ask the user**.

## Goals

- Support **multiple locales** (2+), arbitrary default locale, and per-locale URL structure.
- Keep **Root `/` semantics explicit** (usually default language home).
- Ensure **SEO-safe** i18n: no duplicate homes, clear `hreflang`, consistent trailing slashes.
- Allow clean `src/` structure that scales with more languages.

## Check These Files First

- `astro.config.mjs`
  - `i18n.defaultLocale`
  - `i18n.locales`
  - `i18n.routing.prefixDefaultLocale`
  - `i18n.routing.redirectToDefaultLocale`
- `public/_redirects` for deploy-level canonical redirects.
- `src/i18n/slugs.ts` for locale, section, and URL definitions.
- `src/i18n/ui.ts` for locale labels, section labels, banner text, and feed labels.
- `src/utils/i18n.ts` for fallback, canonical, absolute URL, and SEO link helpers.
- `src/layouts/BaseLayout.astro` for canonical, RSS, and `hreflang` output.
- `src/components/LanguageSwitcher.astro` and `src/components/LanguageBanner.astro` for UI behavior.
- `src/pages/index.astro` and `src/pages/[lang]/index.astro` for root/default-locale home behavior.
- `src/pages/[lang]/blog/index.astro`, `src/pages/[lang]/blog/[...slug].astro`, and `src/pages/[lang]/rss.xml.ts` when blog URLs or feeds are involved.

## Ask When Creating A New Site

- If creating a new site:
  - Ask the user:
    - Which locales? Which is default?
    - Should default locale have a prefix for **subpages** (`/en/about`) or not?
    - Should Root `/` be default-locale home only, or language-chooser?

## Core I18n Rules

- **Locales**
  - `defaultLocale` must be one of `locales`.
  - Allow 2+ locales (e.g. `['en','it','de']`).
  - Never hardcode locales in components – import from config or `slugs.ts`.

- **Routing Mode**
  - If `prefixDefaultLocale: true`:
    - All content lives under `/<lang>/...` in URLs.
    - Root `/` is typically a special default-locale home (separate page).
  - If `prefixDefaultLocale: false`:
    - Default locale lives on `/...`.
    - Other locales live under `/<lang>/...`.
  - Never assume one mode; always **read `astro.config.mjs`**.

- **Root `/` Handling**
  - There should be exactly **one canonical homepage** (usually default locale).
  - If there is a prefixed homepage as well (e.g. `/en/`), `_redirects` should 301 it to `/`.
  - Root logic (banner, language detection, etc.) must be implemented in `src/pages/index.*` **without** relying on runtime server APIs in static mode.

- **Trailing Slash**
  - Use a single global setting (`trailingSlash: 'always' | 'never'`).
  - All routes and redirects must respect this (no mix of `/page` and `/page/`).

## Section & Fallback Model

- Maintain a central **section model** (usually in `slugs.ts`):
  - `SectionKey` (e.g. `blog`, `services`, `projects`).
  - `sectionHomeMap[section][lang]` → URL of that section home in each locale.
- Every deep link should know:
  - its `section` (or `null`),
  - its `alternates` per locale, including a **fallback type**:
    - `direct`: translated page exists.
    - `section`: no translation, but section home exists → link there.
    - `home`: no section home → link to locale home.
- This model is used by **both**:
  - the **Language Switcher**, and
  - the **Language Banner**.

## Banner & Switcher Behaviour (Core Logic)

- **Language Switcher**
  - Always visible.
  - Uses `alternates` to build links per locale.
  - Labelling rule (example, configurable per project):
    - `fallbackType = 'direct'` → label = locale name (e.g. `Italiano`).
    - `fallbackType = 'section'` → label = `locale name + (section label)` (e.g. `Italiano (blog)`).
    - `fallbackType = 'home'` → label = `locale name + (home label)` (e.g. `Italiano (home)` / `Italiano (start)`).

- **Language Banner**
  - Client-side only, uses `navigator.language` and `sessionStorage`.
  - Only shown when:
    - Browser language differs from current page locale.
    - Browser language is supported.
    - Dismiss flag not set in `sessionStorage` (key configurable, e.g. `lang-banner-dismissed`).
  - Banner target URL is the same as Language Switcher’s target for that locale.
  - Banner text depends on `fallbackType` (examples, localizable):
    - `direct`: "This page is available in {Lang}." + "Switch to {Lang}".
    - `section`: "This content is not available in {Lang}." + "Go to {Lang} {section label}.".
    - `home`: "This page is not available in {Lang}." + "Go to {Lang} home page.".

## SEO & Sitemap

- **hreflang**
  - Always generate `hreflang` based on actual alternates per page.
  - Use the real target URL (whether direct, section, or home fallback).
  - Always include an `x-default` entry. For this starter, make it page-specific and default-locale-first when a default-locale alternate exists.

- **Sitemaps**
  - Use `@astrojs/sitemap` with `i18n` options when available.
  - Ensure only **actually generated** pages are in the sitemap (no fallback-only paths).

## When Creating New Sites

- Do **not** hardcode any of these rules.
- Instead:
  - Ask the user about their i18n strategy (locales, default, prefixes, root behaviour).
  - Generate an initial `astro.config.mjs`, `_redirects`, and `slugs.ts` that encode these decisions.
  - Document those decisions briefly in the repo (e.g. `docs/i18n.md`).
