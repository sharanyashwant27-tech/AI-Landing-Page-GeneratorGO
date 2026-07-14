import type { LandingPageData, SeoData } from '../types/landing'
import { slugify } from '../services/export/utils'

function uniqueKeywords(words: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const word of words) {
    const normalized = word.trim().toLowerCase()
    if (!normalized || seen.has(normalized)) continue
    seen.add(normalized)
    result.push(word.trim())
  }
  return result
}

function buildKeywords(data: LandingPageData): string[] {
  const words = [
    data.site.title,
    data.site.description,
    data.navbar.logo,
    data.template?.replace(/-/g, ' ') ?? '',
    ...data.features.map((feature) => feature.title),
    ...data.features.map((feature) => feature.description),
    ...(data.pricing?.map((plan) => plan.plan) ?? []),
  ]

  return uniqueKeywords(
    words
      .join(' ')
      .split(/[\s,;|/]+/)
      .filter((word) => word.length > 2)
      .slice(0, 12)
  )
}

function defaultCanonicalUrl(data: LandingPageData): string {
  const slug = slugify(data.site.title)
  return `https://${slug}.example.com`
}

export function generateJsonLd(data: LandingPageData, canonicalUrl: string): Record<string, unknown>[] {
  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: data.site.title,
      description: data.site.description,
      url: canonicalUrl,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: data.navbar.logo,
      url: canonicalUrl,
      description: data.hero.subheadline,
    },
  ]

  if (data.faq?.items.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: data.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    })
  }

  if (data.hero.image) {
    ;(schemas[1] as Record<string, unknown>).logo = data.hero.image
  }

  return schemas
}

export function generateSeoFromPage(data: LandingPageData): SeoData {
  const title = `${data.site.title} | ${data.hero.headline}`
  const description =
    data.hero.subheadline.length > 160
      ? `${data.hero.subheadline.slice(0, 157)}...`
      : data.hero.subheadline
  const keywords = buildKeywords(data)
  const canonicalUrl = defaultCanonicalUrl(data)
  const image = data.hero.image ?? data.gallery?.images[0]?.src
  const ogTitle = data.site.title
  const ogDescription = data.site.description

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    robots: 'index, follow',
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      image,
      url: canonicalUrl,
      type: 'website',
      siteName: data.navbar.logo,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: ogTitle,
      description: ogDescription,
      image,
      site: `@${slugify(data.navbar.logo).replace(/-/g, '')}`,
    },
    jsonLd: generateJsonLd(data, canonicalUrl),
  }
}

export function applySeoToJson(jsonText: string, seo: SeoData): string {
  const data = JSON.parse(jsonText) as LandingPageData
  data.seo = seo
  return JSON.stringify(data, null, 2)
}

export function resolveSeo(data: LandingPageData): Required<
  Pick<SeoData, 'title' | 'description' | 'keywords' | 'canonicalUrl' | 'robots'>
> &
  SeoData {
  const generated = generateSeoFromPage(data)
  const seo = data.seo ?? {}

  return {
    ...generated,
    ...seo,
    title: seo.title ?? generated.title!,
    description: seo.description ?? generated.description!,
    keywords: seo.keywords ?? generated.keywords!,
    canonicalUrl: seo.canonicalUrl ?? generated.canonicalUrl!,
    robots: seo.robots ?? generated.robots!,
    openGraph: { ...generated.openGraph, ...seo.openGraph },
    twitter: { ...generated.twitter, ...seo.twitter },
    jsonLd: seo.jsonLd ?? generated.jsonLd,
  }
}
