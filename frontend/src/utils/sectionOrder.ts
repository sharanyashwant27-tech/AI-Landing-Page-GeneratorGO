import type { LandingPageData, ReorderableSection } from '../types/landing'

export const DEFAULT_SECTION_ORDER: ReorderableSection[] = [
  'hero',
  'features',
  'gallery',
  'pricing',
  'faq',
  'testimonials',
  'footer',
]

export const SECTION_LABELS: Record<ReorderableSection, string> = {
  hero: 'Hero',
  features: 'Features',
  gallery: 'Gallery',
  pricing: 'Pricing',
  faq: 'FAQ',
  testimonials: 'Testimonials',
  footer: 'Footer',
}

export function normalizeSectionOrder(
  order?: ReorderableSection[]
): ReorderableSection[] {
  const unique = (order ?? []).filter(
    (section, index, sections) =>
      DEFAULT_SECTION_ORDER.includes(section) &&
      sections.indexOf(section) === index
  )

  return [
    ...unique,
    ...DEFAULT_SECTION_ORDER.filter((section) => !unique.includes(section)),
  ]
}

export function applySectionOrderToJson(
  jsonText: string,
  order: ReorderableSection[]
): string {
  try {
    const data = JSON.parse(jsonText) as LandingPageData
    data.sectionOrder = normalizeSectionOrder(order)
    return JSON.stringify(data, null, 2)
  } catch {
    return jsonText
  }
}
