import { locales, defaultLocale, type SupportedLocale, type SectionKey, sectionHomeMap } from '../i18n/slugs';

export type FallbackType = 'direct' | 'section' | 'home';

export interface Alternate {
  lang: SupportedLocale;
  url: string;
  fallbackType: FallbackType;
  section?: SectionKey;
}

export function getSectionFallbackUrl(lang: SupportedLocale, section: SectionKey | undefined): string | null {
  if (!section) return null;
  return sectionHomeMap[section][lang] || null;
}

export function getHomeFallbackUrl(lang: SupportedLocale): string {
  return `/${lang}/`;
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
  translations?: Partial<Record<SupportedLocale, string>>
): Alternate[] {
  const alternates: Alternate[] = [];

  for (const lang of locales) {
    if (lang === currentLang) {
      alternates.push({ lang, url: currentUrl, fallbackType: 'direct', section });
      continue;
    }

    const directUrl = translations?.[lang];
    if (directUrl) {
      alternates.push({ lang, url: directUrl, fallbackType: 'direct', section });
      continue;
    }

    const sectionUrl = getSectionFallbackUrl(lang, section);
    if (sectionUrl) {
      alternates.push({ lang, url: sectionUrl, fallbackType: 'section', section });
      continue;
    }

    alternates.push({ lang, url: getHomeFallbackUrl(lang), fallbackType: 'home' });
  }

  return alternates;
}
