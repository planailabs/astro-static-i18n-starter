import rss from '@astrojs/rss'
import { getCollection } from 'astro:content'
import type { APIRoute, GetStaticPaths, InferGetStaticParamsType } from 'astro'

import { feedMeta } from '../../i18n/ui'
import { locales, type SupportedLocale } from '../../i18n/slugs'
import { buildBlogFeedItems } from '../../utils/blog-feed'
import { createBlogSlugLookup } from '../../utils/blog-slugs'

export const getStaticPaths = (() => {
  return locales.map((lang) => ({
    params: { lang },
  }))
}) satisfies GetStaticPaths

type Params = InferGetStaticParamsType<typeof getStaticPaths>

export const GET: APIRoute = async ({ params, site }) => {
  const { lang } = params as Params
  const allPosts = await getCollection('blog')
  const slugLookup = createBlogSlugLookup(allPosts)
  const meta = feedMeta[lang as SupportedLocale]

  return rss({
    title: meta.title,
    description: meta.description,
    site: site ?? 'https://example.com',
    customData: `<language>${lang}</language>`,
    items: buildBlogFeedItems(allPosts, lang as SupportedLocale, slugLookup),
  })
}
