import type { RSSFeedItem } from '@astrojs/rss'
import type { CollectionEntry } from 'astro:content'

import type { SupportedLocale } from '../i18n/slugs'

type BlogPost = CollectionEntry<'blog'>

export function buildBlogFeedItems(
  posts: BlogPost[],
  lang: SupportedLocale,
  slugLookup: Map<string, string>,
): RSSFeedItem[] {
  return posts
    .filter((post) => post.id.startsWith(`${lang}/`))
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
    .map((post) => {
      const slug = slugLookup.get(post.id)

      if (!slug) {
        throw new Error(`Missing blog slug for RSS item "${post.id}".`)
      }

      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.pubDate,
        link: `/${lang}/blog/${slug}/`,
        categories: post.data.tags,
      }
    })
}
