import { describe, expect, test } from 'vitest'

import { buildAlternates, buildSeoLinks, getCanonicalPath, getHomeFallbackUrl, type Alternate } from './i18n'

describe('i18n URL helpers', () => {
  test('keeps the root homepage canonical for the default locale', () => {
    expect(getCanonicalPath('/en/', 'en')).toBe('/')
    expect(getCanonicalPath('/de/', 'de')).toBe('/de/')
    expect(getHomeFallbackUrl('en')).toBe('/')
  })

  test('builds deduplicated absolute alternate links with page-specific x-default', () => {
    const alternates: Alternate[] = [
      { lang: 'en', url: '/', fallbackType: 'direct' },
      { lang: 'de', url: '/de/', fallbackType: 'direct' },
      { lang: 'en', url: '/', fallbackType: 'direct' },
    ]

    expect(buildSeoLinks(alternates, 'https://example.com')).toEqual([
      { hreflang: 'x-default', href: 'https://example.com/' },
      { hreflang: 'en', href: 'https://example.com/' },
      { hreflang: 'de', href: 'https://example.com/de/' },
    ])
  })

  test('uses configured home paths for homepage alternates', () => {
    expect(
      buildAlternates('en', '/', undefined, {
        en: '/',
        de: '/de/',
      }),
    ).toEqual([
      { lang: 'en', url: '/', fallbackType: 'direct', section: undefined },
      { lang: 'de', url: '/de/', fallbackType: 'direct', section: undefined },
    ])
  })
})
