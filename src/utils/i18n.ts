import { defaultLocale, locales, type SupportedLocale, type SectionKey, sectionHomeMap } from '../i18n/slugs'

export type FallbackType = 'direct' | 'section' | 'home'

export interface Alternate {
  lang: SupportedLocale
  url: string
  fallbackType: FallbackType
  section?: SectionKey
}

export interface SeoLink {
  hreflang: SupportedLocale | 'x-default'
  href: string
}

export function getSectionFallbackUrl(lang: SupportedLocale, section: SectionKey | undefined): string | null {
  if (!section) return null
  return sectionHomeMap[section][lang] || null
}

export function getHomeFallbackUrl(lang: SupportedLocale): string {
  if (lang === defaultLocale) return '/'
  return `/${lang}/`
}

export function getCanonicalPath(pathname: string, lang: SupportedLocale): string {
  if (lang === defaultLocale && pathname === `/${defaultLocale}/`) return '/'
  return pathname
}

export function buildAbsoluteUrl(pathname: string, site: string | URL): string {
  return new URL(pathname, site).toString()
}

export function dedupeAlternates(alternates: Alternate[]): Alternate[] {
  const seen = new Set<SupportedLocale>()
  const deduped: Alternate[] = []

  for (const alternate of alternates) {
    if (seen.has(alternate.lang)) continue
    seen.add(alternate.lang)
    deduped.push(alternate)
  }

  return deduped
}

export function buildSeoLinks(alternates: Alternate[], site: string | URL): SeoLink[] {
  const deduped = dedupeAlternates(alternates)
  const defaultAlternate = deduped.find((alternate) => alternate.lang === defaultLocale) ?? deduped[0]
  const links: SeoLink[] = []

  if (defaultAlternate) {
    links.push({
      hreflang: 'x-default',
      href: buildAbsoluteUrl(defaultAlternate.url, site),
    })
  }

  for (const alternate of deduped) {
    links.push({
      hreflang: alternate.lang,
      href: buildAbsoluteUrl(alternate.url, site),
    })
  }

  return links
}

/**
 * Builds the alternates array for a given page.
 * Provide the direct translations if they exist.
 * For locales without direct translation, it falls back to the section home, then locale home.
 */
export function buildAlternates(
  currentLang: SupportedLocale,
  currentUrl: string,
  section?: SectionKey,
  translations?: Partial<Record<SupportedLocale, string>>,
): Alternate[] {
  const alternates: Alternate[] = []

  for (const lang of locales) {
    if (lang === currentLang) {
      alternates.push({ lang, url: currentUrl, fallbackType: 'direct', section })
      continue
    }

    const directUrl = translations?.[lang]
    if (directUrl) {
      alternates.push({ lang, url: directUrl, fallbackType: 'direct', section })
      continue
    }

    const sectionUrl = getSectionFallbackUrl(lang, section)
    if (sectionUrl) {
      alternates.push({ lang, url: sectionUrl, fallbackType: 'section', section })
      continue
    }

    alternates.push({ lang, url: getHomeFallbackUrl(lang), fallbackType: 'home' })
  }

  return alternates
}
