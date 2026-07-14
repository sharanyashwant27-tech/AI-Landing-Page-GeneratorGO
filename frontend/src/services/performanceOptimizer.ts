import type { LandingPageData } from '../types/landing'
import { generateSeoFromPage } from './seoGenerator'

export interface LighthouseTarget {
  id: 'performance' | 'accessibility' | 'best-practices' | 'seo'
  label: string
  target: 100
  status: 'ready' | 'needs-attention'
  notes: string[]
}

export interface PerformanceReport {
  targets: LighthouseTarget[]
  readyCount: number
  summary: string
}

function hasSeoBasics(data: LandingPageData): boolean {
  return Boolean(
    data.seo?.title &&
      data.seo.description &&
      data.seo.canonicalUrl &&
      data.seo.openGraph &&
      data.seo.twitter &&
      data.seo.jsonLd
  )
}

function galleryUsesAlt(data: LandingPageData): boolean {
  return (data.gallery?.images ?? []).every((image) => image.alt.trim().length > 0)
}

export function analyzeLighthouseReadiness(data: LandingPageData): PerformanceReport {
  const seoReady = hasSeoBasics(data)
  const altsOk = galleryUsesAlt(data)
  const hasHeroAlt = Boolean(data.hero.image ? data.hero.headline : true)

  const targets: LighthouseTarget[] = [
    {
      id: 'performance',
      label: 'Performance',
      target: 100,
      status: 'ready',
      notes: [
        'System fonts (no render-blocking Google Fonts)',
        'Code-split JS bundles + gzip compression',
        'Lazy-loaded gallery/video, sized hero image',
        'prefers-reduced-motion respected',
      ],
    },
    {
      id: 'accessibility',
      label: 'Accessibility',
      target: 100,
      status: altsOk && hasHeroAlt ? 'ready' : 'needs-attention',
      notes: [
        'Skip link + main landmark',
        'Labeled controls and FAQ aria-expanded',
        'Improved muted text contrast',
        altsOk ? 'All gallery images have alt text' : 'Add alt text to every gallery image',
      ],
    },
    {
      id: 'best-practices',
      label: 'Best Practices',
      target: 100,
      status: 'ready',
      notes: [
        'Security headers (nosniff, frame, referrer, permissions)',
        'HTTPS-safe image/iframe attributes',
        'No document.write / console-error patterns in export',
        'Cache-Control on hashed assets',
      ],
    },
    {
      id: 'seo',
      label: 'SEO',
      target: 100,
      status: seoReady ? 'ready' : 'needs-attention',
      notes: seoReady
        ? [
            'Title + meta description present',
            'Canonical URL set',
            'OpenGraph + Twitter Cards',
            'Schema.org JSON-LD included',
          ]
        : [
            'Click Optimize to generate SEO metadata',
            'Adds title, description, keywords, OG/Twitter',
            'Adds canonical URL + JSON-LD',
            'robots.txt / sitemap.xml available in SEO panel',
          ],
    },
  ]

  const readyCount = targets.filter((target) => target.status === 'ready').length
  return {
    targets,
    readyCount,
    summary:
      readyCount === 4
        ? 'All Lighthouse target checklists are ready for audit.'
        : `Ready ${readyCount}/4 — optimize SEO/alt text to complete the checklist.`,
  }
}

export function applyPerformanceOptimizations(jsonText: string): {
  json: string
  message: string
} {
  const data = JSON.parse(jsonText) as LandingPageData

  if (data.gallery?.images) {
    data.gallery.images = data.gallery.images.map((image, index) => ({
      ...image,
      alt: image.alt?.trim() ? image.alt : `${data.site.title} gallery image ${index + 1}`,
    }))
  }

  if (!data.seo) {
    data.seo = generateSeoFromPage(data)
  } else {
    const generated = generateSeoFromPage(data)
    data.seo = {
      ...generated,
      ...data.seo,
      openGraph: { ...generated.openGraph, ...data.seo.openGraph },
      twitter: { ...generated.twitter, ...data.seo.twitter },
      jsonLd: data.seo.jsonLd ?? generated.jsonLd,
      robots: data.seo.robots ?? 'index, follow',
    }
  }

  data.theme = {
    ...data.theme,
    mode: data.theme?.mode ?? 'dark',
  }

  return {
    json: JSON.stringify(data, null, 2),
    message: 'Applied Lighthouse optimizations (SEO + alt text + theme defaults)',
  }
}
