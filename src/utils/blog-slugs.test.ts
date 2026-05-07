import { describe, expect, test } from 'vitest'

import { buildBlogSlug, createBlogSlugLookup } from './blog-slugs'

function post(id: string, data: Record<string, unknown>) {
  return {
    id,
    data: {
      title: 'Title',
      description: 'Description',
      pubDate: new Date('2026-05-07T00:00:00.000Z'),
      translationKey: id,
      ...data,
    },
  } as never
}

describe('blog slug helpers', () => {
  test('builds stable UTC date slugs for an individual post', () => {
    expect(buildBlogSlug(post('en/hello-world.mdx', { slugBase: 'hello-world' }), 'en')).toBe('20260507-1-hello-world')
  })

  test('assigns deterministic per-locale daily sequence numbers', () => {
    const lookup = createBlogSlugLookup([
      post('en/zeta.mdx', { slugBase: 'zeta' }),
      post('en/alpha.mdx', { slugBase: 'alpha' }),
      post('de/alpha.mdx', { slugBase: 'alpha' }),
    ])

    expect(lookup.get('en/alpha.mdx')).toBe('20260507-1-alpha')
    expect(lookup.get('en/zeta.mdx')).toBe('20260507-2-zeta')
    expect(lookup.get('de/alpha.mdx')).toBe('20260507-1-alpha')
  })

  test('throws when explicit sequence numbers create duplicate slugs', () => {
    expect(() =>
      createBlogSlugLookup([
        post('en/a.mdx', { slugBase: 'same', sequence: 1 }),
        post('en/b.mdx', { slugBase: 'same', sequence: 1 }),
      ]),
    ).toThrow('Duplicate blog slug')
  })
})
