export type SectionKey = 'blog' | 'services' | 'projects' | 'about';
export type SupportedLocale = 'en' | 'de';

export const locales: SupportedLocale[] = ['en', 'de'];
export const defaultLocale: SupportedLocale = 'en';

export const sectionHomeMap: Record<SectionKey, Record<SupportedLocale, string | null>> = {
  blog: {
    en: '/en/blog/',
    de: '/de/blog/',
  },
  services: {
    en: '/en/services/',
    de: '/de/leistungen/',
  },
  projects: {
    en: '/en/projects/',
    de: '/de/projekte/',
  },
  about: {
    en: '/en/about-us/',
    de: '/de/ueber-uns/',
  },
};
