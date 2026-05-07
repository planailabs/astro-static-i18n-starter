import { describe, expect, test } from 'vitest'

import { buildBlogFeedItems } from './blog-feed'

function post(id: string, data: Record<string, unknown>) {
  return {
    id,
    data: {
      title: 'Hello World',
      description: 'First post.',
      pubDate: new Date('2026-05-07T00:00:00.000Z'),
      translationKey: 'hello-world',
      tags: ['astro', 'i18n'],
      draft: false,
      ...data,
    },
  } as never
}

describe('blog feed helpers', () => {
  test('builds locale-specific RSS items from blog content', () => {
    expect(
      buildBlogFeedItems(
        [post('en/hello-world.mdx', {}), post('de/hello-world.mdx', { title: 'Hallo Welt' })],
        'en',
        new Map([
          ['en/hello-world.mdx', '20260507-1-hello-world'],
          ['de/hello-world.mdx', '20260507-1-hallo-welt'],
        ]),
      ),
    ).toEqual([
      {
        title: 'Hello World',
        description: 'First post.',
        pubDate: new Date('2026-05-07T00:00:00.000Z'),
        link: '/en/blog/20260507-1-hello-world/',
        categories: ['astro', 'i18n'],
      },
    ])
  })
})
