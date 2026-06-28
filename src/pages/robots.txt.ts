import type { APIRoute } from 'astro'

// Dynamic robots.txt so the sitemap URL always tracks `site` in astro.config.mjs
// (no second place to update when the production domain changes).
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /']
  if (site) lines.push('', `Sitemap: ${new URL('sitemap-index.xml', site).href}`)

  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
