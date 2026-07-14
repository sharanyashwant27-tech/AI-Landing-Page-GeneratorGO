export interface NavLink {
  label: string
  href: string
}

export interface Feature {
  icon: string
  title: string
  description: string
}

export interface Statistic {
  value: string
  label: string
}

export interface GalleryImage {
  src: string
  alt: string
}

export interface PricingPlan {
  plan: string
  price: string
  features: string[]
  highlighted?: boolean
}

export interface FAQItem {
  question: string
  answer: string
}

export interface Testimonial {
  name: string
  company: string
  message: string
}

export type ReorderableSection =
  | 'hero'
  | 'features'
  | 'gallery'
  | 'pricing'
  | 'faq'
  | 'testimonials'
  | 'footer'

export type SectionType =
  | 'hero'
  | 'features'
  | 'statistics'
  | 'gallery'
  | 'video'
  | 'pricing'
  | 'faq'
  | 'testimonials'
  | 'cta'
  | 'footer'

export interface SectionInstance {
  id: string
  type: SectionType
  visible: boolean
  content: unknown
}

export type TemplateId =
  | 'startup'
  | 'restaurant'
  | 'coffee-shop'
  | 'gym'
  | 'medical'
  | 'travel'
  | 'school'
  | 'real-estate'
  | 'ngo'
  | 'law-firm'

export interface LandingPageData {
  site: {
    title: string
    description: string
  }
  template?: TemplateId
  sectionOrder?: ReorderableSection[]
  sectionInstances?: SectionInstance[]
  sectionVisibility?: {
    navbar?: boolean
  }
  customCss?: string
  theme?: {
    preset?:
      | 'corporate'
      | 'startup'
      | 'portfolio'
      | 'agency'
      | 'medical'
      | 'restaurant'
      | 'real-estate'
      | 'education'
      | 'saas'
      | 'finance'
    mode?: 'dark' | 'light'
    primaryColor?: string
    secondaryColor?: string
    accentColor?: string
    fontFamily?: string
    fontUrl?: string
  }
  navbar: {
    logo: string
    links: NavLink[]
    ctaText?: string
    ctaLink?: string
  }
  hero: {
    headline: string
    subheadline: string
    buttonText: string
    buttonLink: string
    image?: string
  }
  features: Feature[]
  statistics?: {
    title?: string
    items: Statistic[]
  }
  gallery?: {
    title?: string
    subtitle?: string
    images: GalleryImage[]
  }
  video?: {
    title?: string
    subtitle?: string
    url: string
    thumbnail?: string
  }
  pricing?: PricingPlan[]
  faq?: {
    title?: string
    items: FAQItem[]
  }
  testimonials?: Testimonial[]
  cta?: {
    headline: string
    subheadline: string
    buttonText: string
    buttonLink: string
  }
  footer: {
    copyright: string
    links?: NavLink[]
  }
  seo?: SeoData
  accessibility?: {
    ariaLabels?: boolean
    keyboardNavigation?: boolean
    highContrast?: boolean
    focusIndicators?: boolean
    screenReaders?: boolean
    skipLink?: boolean
    reduceMotion?: boolean
  }
}

export interface SavedConfig {
  id: string
  name: string
  config: string
  created_at: string
  updated_at: string
}

export interface ConfigVersion {
  id: string
  page_id: string
  name: string
  config: string
  created_at: string
}

export interface SeoOpenGraph {
  title?: string
  description?: string
  image?: string
  url?: string
  type?: string
  siteName?: string
}

export interface SeoTwitter {
  card?: 'summary' | 'summary_large_image'
  title?: string
  description?: string
  image?: string
  site?: string
  creator?: string
}

export interface SeoData {
  title?: string
  description?: string
  keywords?: string[]
  canonicalUrl?: string
  robots?: string
  openGraph?: SeoOpenGraph
  twitter?: SeoTwitter
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}
