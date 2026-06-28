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

// User-facing copy for the built-in pages. This is the single place to localize
// page text — pages should read from here instead of inlining `lang === '…'`
// ternaries (which silently break the moment a third locale is added).
export const pages: Record<
  SupportedLocale,
  {
    home: { title: string; description: string; heading: string; intro: string; blogCta: string }
    blogIndex: { title: string; description: string; heading: string; empty: string }
  }
> = {
  en: {
    home: {
      title: 'Home',
      description: 'Homepage for the static Astro i18n starter.',
      heading: 'Welcome to our website',
      intro: 'This is the homepage in the static Astro starter.',
      blogCta: 'Go to Blog',
    },
    blogIndex: {
      title: 'Blog',
      description: 'Latest blog posts in English.',
      heading: 'Our Blog',
      empty: 'No posts available yet.',
    },
  },
  de: {
    home: {
      title: 'Startseite',
      description: 'Startseite des statischen Astro i18n Starters.',
      heading: 'Willkommen auf unserer Webseite',
      intro: 'Dies ist die Startseite im statischen Astro Starter.',
      blogCta: 'Zum Blog',
    },
    blogIndex: {
      title: 'Blog',
      description: 'Aktuelle Blogbeiträge auf Deutsch.',
      heading: 'Unser Blog',
      empty: 'Noch keine Beiträge vorhanden.',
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
