import type { CollectionEntry } from 'astro:content';

export function buildBlogSlug(post: CollectionEntry<'blog'>, locale: string): string {
  const date = post.data.pubDate;
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  
  // For a template, we simplify N to 1. In a real app, this might calculate the daily index.
  const n = '1';
  
  // Use slugBase from frontmatter, or fallback to the file slug stripped of language prefix if any
  let name = post.data.slugBase;
  if (!name) {
    // If post.id is e.g. "en/hello-world.md", extract "hello-world"
    const parts = post.id.split('/');
    const filename = parts[parts.length - 1];
    name = filename.replace(/\.[^/.]+$/, ''); 
  }
  
  return `${yyyy}${mm}${dd}-${n}-${name}`;
}
