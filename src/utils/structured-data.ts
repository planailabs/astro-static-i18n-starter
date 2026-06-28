import type { SupportedLocale } from '../i18n/slugs'
import { siteName } from '../i18n/ui'

/**
 * Minimal, Google-recognized JSON-LD. `WebSite` for pages/listings and
 * `BlogPosting` for articles. Kept intentionally small — only fields that
 * earn rich-result value. Stringify the result into a
 * <script type="application/ld+json"> tag.
 */
export interface JsonLdInput {
  ogType: 'website' | 'article'
  title: string
  description?: string
  canonicalUrl: string
  imageUrl: string
  lang: SupportedLocale
  siteUrl: string
  publishedTime?: Date
  modifiedTime?: Date
}

export function buildJsonLd(input: JsonLdInput): Record<string, unknown> {
  const { ogType, title, description, canonicalUrl, imageUrl, lang, siteUrl, publishedTime, modifiedTime } = input

  if (ogType === 'article') {
    // `datePublished` is only emitted when we actually have a date. Defaulting a
    // missing date to the Unix epoch would silently ship "1970-01-01" to crawlers;
    // omitting it instead makes Google's rich-result test flag the gap so the
    // missing `publishedTime` gets noticed and fixed.
    return {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      ...(description ? { description } : {}),
      inLanguage: lang,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      url: canonicalUrl,
      image: imageUrl,
      ...(publishedTime ? { datePublished: publishedTime.toISOString() } : {}),
      ...((modifiedTime ?? publishedTime) ? { dateModified: (modifiedTime ?? publishedTime)!.toISOString() } : {}),
      author: { '@type': 'Organization', name: siteName, url: siteUrl },
      publisher: { '@type': 'Organization', name: siteName, url: siteUrl },
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl,
    inLanguage: lang,
  }
}
