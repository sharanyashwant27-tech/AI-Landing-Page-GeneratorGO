import type {
  LandingPageData,
  ReorderableSection,
  SectionInstance,
  SectionType,
} from '../types/landing'
import { normalizeSectionOrder } from './sectionOrder'

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  hero: 'Hero',
  features: 'Features',
  statistics: 'Statistics',
  gallery: 'Gallery',
  video: 'Video',
  pricing: 'Pricing',
  faq: 'FAQ',
  testimonials: 'Testimonials',
  cta: 'CTA',
  footer: 'Footer',
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

function cloneContent<T>(value: T): T {
  return structuredClone(value)
}

function contentForType(data: LandingPageData, type: SectionType): unknown {
  switch (type) {
    case 'hero':
      return cloneContent(data.hero)
    case 'features':
      return cloneContent(data.features)
    case 'statistics':
      return cloneContent(data.statistics ?? { title: 'Statistics', items: [{ value: '0', label: 'Metric' }] })
    case 'gallery':
      return cloneContent(data.gallery ?? { title: 'Gallery', images: [] })
    case 'video':
      return cloneContent(
        data.video ?? {
          title: 'Video',
          url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        }
      )
    case 'pricing':
      return cloneContent(data.pricing ?? [{ plan: 'Starter', price: '$0', features: ['Basic'] }])
    case 'faq':
      return cloneContent(data.faq ?? { title: 'FAQ', items: [{ question: 'Question?', answer: 'Answer.' }] })
    case 'testimonials':
      return cloneContent(
        data.testimonials ?? [{ name: 'Alex', company: 'Acme', message: 'Great product!' }]
      )
    case 'cta':
      return cloneContent(
        data.cta ?? {
          headline: 'Get Started',
          subheadline: 'Join us today.',
          buttonText: 'Sign Up',
          buttonLink: '#',
        }
      )
    case 'footer':
      return cloneContent(data.footer)
  }
}

function expandOrder(order: ReorderableSection[], data: LandingPageData): SectionType[] {
  const expanded: SectionType[] = []
  for (const section of order) {
    switch (section) {
      case 'features':
        expanded.push('features')
        if (data.statistics) expanded.push('statistics')
        break
      case 'gallery':
        if (data.gallery) expanded.push('gallery')
        if (data.video) expanded.push('video')
        if (!data.gallery && !data.video) expanded.push('gallery')
        break
      case 'testimonials':
        if (data.testimonials) expanded.push('testimonials')
        if (data.cta) expanded.push('cta')
        if (!data.testimonials && !data.cta) expanded.push('testimonials')
        break
      default:
        expanded.push(section)
    }
  }
  return expanded
}

export function materializeSectionInstances(data: LandingPageData): SectionInstance[] {
  if (data.sectionInstances && data.sectionInstances.length > 0) {
    return data.sectionInstances.map((instance) => ({
      ...instance,
      content: cloneContent(instance.content),
    }))
  }

  const order = normalizeSectionOrder(data.sectionOrder)
  return expandOrder(order, data).map((type, index) => ({
    id: `legacy-${type}-${index}`,
    type,
    visible: true,
    content: contentForType(data, type),
  }))
}

export function syncLegacyFieldsFromInstances(
  data: LandingPageData,
  instances: SectionInstance[]
): LandingPageData {
  const next: LandingPageData = { ...data, sectionInstances: instances }
  const firstOf = (type: SectionType) => instances.find((item) => item.type === type)

  const hero = firstOf('hero')
  if (hero) next.hero = hero.content as LandingPageData['hero']

  const features = firstOf('features')
  if (features) next.features = features.content as LandingPageData['features']

  const statistics = firstOf('statistics')
  next.statistics = statistics
    ? (statistics.content as NonNullable<LandingPageData['statistics']>)
    : undefined

  const gallery = firstOf('gallery')
  next.gallery = gallery
    ? (gallery.content as NonNullable<LandingPageData['gallery']>)
    : undefined

  const video = firstOf('video')
  next.video = video ? (video.content as NonNullable<LandingPageData['video']>) : undefined

  const pricing = firstOf('pricing')
  next.pricing = pricing
    ? (pricing.content as NonNullable<LandingPageData['pricing']>)
    : undefined

  const faq = firstOf('faq')
  next.faq = faq ? (faq.content as NonNullable<LandingPageData['faq']>) : undefined

  const testimonials = firstOf('testimonials')
  next.testimonials = testimonials
    ? (testimonials.content as NonNullable<LandingPageData['testimonials']>)
    : undefined

  const cta = firstOf('cta')
  next.cta = cta ? (cta.content as NonNullable<LandingPageData['cta']>) : undefined

  const footer = firstOf('footer')
  if (footer) next.footer = footer.content as LandingPageData['footer']

  const mappedOrder: ReorderableSection[] = []
  for (const instance of instances) {
    const legacy =
      instance.type === 'statistics'
        ? 'features'
        : instance.type === 'video'
          ? 'gallery'
          : instance.type === 'cta'
            ? 'testimonials'
            : (instance.type as ReorderableSection)
    if (!mappedOrder.includes(legacy)) mappedOrder.push(legacy)
  }
  next.sectionOrder = normalizeSectionOrder(mappedOrder)

  return next
}

export function applySectionInstancesToJson(
  jsonText: string,
  instances: SectionInstance[]
): string {
  try {
    const data = JSON.parse(jsonText) as LandingPageData
    const next = syncLegacyFieldsFromInstances(data, instances)
    return JSON.stringify(next, null, 2)
  } catch {
    return jsonText
  }
}

export function duplicateSectionInstance(
  instances: SectionInstance[],
  id: string
): SectionInstance[] {
  const index = instances.findIndex((item) => item.id === id)
  if (index < 0) return instances
  const source = instances[index]
  const copy: SectionInstance = {
    id: newId(),
    type: source.type,
    visible: true,
    content: cloneContent(source.content),
  }
  const next = [...instances]
  next.splice(index + 1, 0, copy)
  return next
}

export function toggleSectionVisibility(
  instances: SectionInstance[],
  id: string
): SectionInstance[] {
  return instances.map((item) =>
    item.id === id ? { ...item, visible: !item.visible } : item
  )
}

export function reorderSectionInstances(
  instances: SectionInstance[],
  activeId: string,
  overId: string
): SectionInstance[] {
  const oldIndex = instances.findIndex((item) => item.id === activeId)
  const newIndex = instances.findIndex((item) => item.id === overId)
  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return instances
  const next = [...instances]
  const [moved] = next.splice(oldIndex, 1)
  next.splice(newIndex, 0, moved)
  return next
}

export function deleteSectionInstance(
  instances: SectionInstance[],
  id: string
): SectionInstance[] {
  const target = instances.find((item) => item.id === id)
  if (!target) return instances
  const sameTypeCount = instances.filter((item) => item.type === target.type).length
  if (sameTypeCount <= 1 && (target.type === 'hero' || target.type === 'footer' || target.type === 'features')) {
    return instances
  }
  return instances.filter((item) => item.id !== id)
}

export function searchSectionInstances(
  instances: SectionInstance[],
  query: string
): SectionInstance[] {
  const q = query.trim().toLowerCase()
  if (!q) return instances
  return instances.filter((item) => {
    const label = SECTION_TYPE_LABELS[item.type].toLowerCase()
    const blob = JSON.stringify(item.content).toLowerCase()
    return label.includes(q) || blob.includes(q) || item.id.toLowerCase().includes(q)
  })
}

export function applyInstanceToData(
  data: LandingPageData,
  instance: SectionInstance
): LandingPageData {
  const next: LandingPageData = { ...data }
  switch (instance.type) {
    case 'hero':
      next.hero = instance.content as LandingPageData['hero']
      break
    case 'features':
      next.features = instance.content as LandingPageData['features']
      break
    case 'statistics':
      next.statistics = instance.content as NonNullable<LandingPageData['statistics']>
      break
    case 'gallery':
      next.gallery = instance.content as NonNullable<LandingPageData['gallery']>
      break
    case 'video':
      next.video = instance.content as NonNullable<LandingPageData['video']>
      break
    case 'pricing':
      next.pricing = instance.content as NonNullable<LandingPageData['pricing']>
      break
    case 'faq':
      next.faq = instance.content as NonNullable<LandingPageData['faq']>
      break
    case 'testimonials':
      next.testimonials = instance.content as NonNullable<LandingPageData['testimonials']>
      break
    case 'cta':
      next.cta = instance.content as NonNullable<LandingPageData['cta']>
      break
    case 'footer':
      next.footer = instance.content as LandingPageData['footer']
      break
  }
  return next
}

export function getSectionSearchText(instance: SectionInstance): string {
  return `${SECTION_TYPE_LABELS[instance.type]} ${JSON.stringify(instance.content)}`
}
