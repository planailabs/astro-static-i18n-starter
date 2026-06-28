import type { SectionKey, SupportedLocale } from './slugs'

export const localeNames: Record<SupportedLocale, string> = {
  en: 'English',
  de: 'Deutsch',
}

// Site name used for og:site_name and JSON-LD. Replace per project.
export const siteName = 'Astro i18n Starter'

// BCP-47 locale (`en`) -> Open Graph locale (`en_US`). Adjust the region to taste
// (e.g. `en_GB`, `de_AT`); used for og:locale and og:locale:alternate.
export const ogLocale: Record<SupportedLocale, string> = {
  en: 'en_US',
  de: 'de_DE',
}

export const sectionLabels: Record<SectionKey, Record<SupportedLocale, string>> = {
  blog: {
    en: 'blog',
    de: 'Blog',
  },
  services: {
    en: 'services',
    de: 'Leistungen',
  },
  projects: {
    en: 'projects',
    de: 'Projekte',
  },
  about: {
    en: 'about',
    de: 'Über uns',
  },
}

export const homeLabels: Record<SupportedLocale, string> = {
  en: 'home',
  de: 'Startseite',
}

export const bannerMessages: Record<
  SupportedLocale,
  Record<'direct' | 'section' | 'home', { message: string; link: string }>
> = {
  en: {
    direct: {
      message: 'This page is available in {locale}.',
      link: 'Switch to {locale}',
    },
    section: {
      message: 'This content is not available in {locale}.',
      link: 'Go to {locale} {section}',
    },
    home: {
      message: 'This page is not available in {locale}.',
      link: 'Go to {locale} {home}',
    },
  },
  de: {
    direct: {
      message: 'Diese Seite ist auf {locale} verfügbar.',
      link: 'Zu {locale} wechseln',
    },
    section: {
      message: 'Dieser Inhalt ist auf {locale} nicht verfügbar.',
      link: 'Zum Bereich {section} auf {locale}',
    },
    home: {
      message: 'Diese Seite ist auf {locale} nicht verfügbar.',
      link: 'Zur {home} auf {locale}',
    },
  },
}

export const feedMeta: Record<SupportedLocale, { title: string; description: string }> = {
  en: {
    title: 'Astro i18n Starter Blog',
    description: 'Latest English posts from the Astro i18n starter.',
  },
  de: {
    title: 'Astro i18n Starter Blog',
    description: 'Aktuelle deutschsprachige Beiträge aus dem Astro i18n Starter.',
  },
}
