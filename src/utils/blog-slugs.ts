import type { CollectionEntry } from 'astro:content'

type BlogPost = CollectionEntry<'blog'>

interface BlogSlugParts {
  dateKey: string
  name: string
  sequence: number
}

function getDateKey(date: Date): string {
  const yyyy = date.getUTCFullYear()
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')

  return `${yyyy}${mm}${dd}`
}

function getBlogPostLocale(post: BlogPost): string {
  const [locale] = post.id.split('/')
  return locale
}

function normalizeSlugName(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  if (!slug) {
    throw new Error(`Blog post "${value}" does not produce a valid slug name.`)
  }

  return slug
}

function getBlogPostName(post: BlogPost): string {
  if (post.data.slugBase) return normalizeSlugName(post.data.slugBase)

  const parts = post.id.split('/')
  const filename = parts[parts.length - 1]

  return normalizeSlugName(filename.replace(/\.[^/.]+$/, ''))
}

function getExplicitSequence(post: BlogPost): number | undefined {
  return (post.data as { sequence?: number }).sequence
}

function buildBlogSlugFromParts({ dateKey, sequence, name }: BlogSlugParts): string {
  return `${dateKey}-${sequence}-${name}`
}

export function buildBlogSlug(post: BlogPost, _locale: string, sequence = getExplicitSequence(post) ?? 1): string {
  const date = post.data.pubDate
  return buildBlogSlugFromParts({
    dateKey: getDateKey(date),
    sequence,
    name: getBlogPostName(post),
  })
}

export function createBlogSlugLookup(posts: BlogPost[]): Map<string, string> {
  const groupedPosts = new Map<string, BlogPost[]>()

  for (const post of posts) {
    const key = `${getBlogPostLocale(post)}:${getDateKey(post.data.pubDate)}`
    groupedPosts.set(key, [...(groupedPosts.get(key) ?? []), post])
  }

  const lookup = new Map<string, string>()

  for (const group of groupedPosts.values()) {
    const explicitSequences = new Set<number>()
    const automaticPosts: BlogPost[] = []

    for (const post of group) {
      const explicitSequence = getExplicitSequence(post)

      if (explicitSequence) {
        explicitSequences.add(explicitSequence)
      } else {
        automaticPosts.push(post)
      }
    }

    automaticPosts.sort((a, b) => {
      const nameComparison = getBlogPostName(a).localeCompare(getBlogPostName(b))
      if (nameComparison !== 0) return nameComparison

      return a.id.localeCompare(b.id)
    })

    const assignedSequences = new Map<string, number>()
    let nextSequence = 1

    for (const post of group) {
      const explicitSequence = getExplicitSequence(post)
      if (explicitSequence) assignedSequences.set(post.id, explicitSequence)
    }

    for (const post of automaticPosts) {
      while (explicitSequences.has(nextSequence)) {
        nextSequence += 1
      }

      assignedSequences.set(post.id, nextSequence)
      explicitSequences.add(nextSequence)
      nextSequence += 1
    }

    const slugsInGroup = new Map<string, string>()

    for (const post of group) {
      const sequence = assignedSequences.get(post.id)
      if (!sequence) {
        throw new Error(`Unable to assign blog slug sequence for "${post.id}".`)
      }

      const slug = buildBlogSlug(post, getBlogPostLocale(post), sequence)
      const existingPostId = slugsInGroup.get(slug)

      if (existingPostId) {
        throw new Error(`Duplicate blog slug "${slug}" generated for "${existingPostId}" and "${post.id}".`)
      }

      slugsInGroup.set(slug, post.id)
      lookup.set(post.id, slug)
    }
  }

  return lookup
}
