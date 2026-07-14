import type { LandingPageData } from '../../types/landing'
import { resolveSeo } from '../seoGenerator'
import { escapeHtml } from '../export/utils'

function metaTag(name: string, content: string): string {
  if (!content) return ''
  return `  <meta name="${escapeHtml(name)}" content="${escapeHtml(content)}" />`
}

function propertyTag(property: string, content: string): string {
  if (!content) return ''
  return `  <meta property="${escapeHtml(property)}" content="${escapeHtml(content)}" />`
}

export function renderSeoHeadTags(data: LandingPageData): string {
  const seo = resolveSeo(data)
  const keywords = seo.keywords?.join(', ') ?? ''
  const jsonLd = seo.jsonLd
    ? JSON.stringify(seo.jsonLd, null, 2)
    : ''

  const tags = [
    `  <title>${escapeHtml(seo.title!)}</title>`,
    metaTag('description', seo.description!),
    metaTag('keywords', keywords),
    metaTag('robots', seo.robots!),
    seo.canonicalUrl
      ? `  <link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`
      : '',
    propertyTag('og:title', seo.openGraph?.title ?? seo.title!),
    propertyTag('og:description', seo.openGraph?.description ?? seo.description!),
    propertyTag('og:image', seo.openGraph?.image ?? ''),
    propertyTag('og:url', seo.openGraph?.url ?? seo.canonicalUrl ?? ''),
    propertyTag('og:type', seo.openGraph?.type ?? 'website'),
    propertyTag('og:site_name', seo.openGraph?.siteName ?? data.navbar.logo),
    metaTag('twitter:card', seo.twitter?.card ?? 'summary_large_image'),
    metaTag('twitter:title', seo.twitter?.title ?? seo.title!),
    metaTag('twitter:description', seo.twitter?.description ?? seo.description!),
    metaTag('twitter:image', seo.twitter?.image ?? seo.openGraph?.image ?? ''),
    metaTag('twitter:site', seo.twitter?.site ?? ''),
    metaTag('twitter:creator', seo.twitter?.creator ?? ''),
    jsonLd
      ? `  <script type="application/ld+json">\n${jsonLd}\n  </script>`
      : '',
  ]

  return tags.filter(Boolean).join('\n')
}

export function generateRobotsTxt(canonicalUrl: string): string {
  const base = canonicalUrl.replace(/\/$/, '')
  return `User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`
}

export function generateSitemapXml(canonicalUrl: string): string {
  const loc = canonicalUrl.endsWith('/') ? canonicalUrl : `${canonicalUrl}/`
  const today = new Date().toISOString().split('T')[0]

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`
}

export function getSeoPreviewLines(data: LandingPageData): string[] {
  const seo = resolveSeo(data)
  return [
    `Title: ${seo.title}`,
    `Description: ${seo.description}`,
    `Keywords: ${seo.keywords?.join(', ')}`,
    `Canonical: ${seo.canonicalUrl}`,
    `OG: ${seo.openGraph?.title} — ${seo.openGraph?.description}`,
    `Twitter: ${seo.twitter?.card} — ${seo.twitter?.title}`,
    `JSON-LD: ${Array.isArray(seo.jsonLd) ? seo.jsonLd.length : 1} schema block(s)`,
    `robots.txt + sitemap.xml ready for export`,
  ]
}
