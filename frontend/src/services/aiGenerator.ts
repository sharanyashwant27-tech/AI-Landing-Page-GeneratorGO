import { getTemplate } from '../data/templates'
import type { LandingPageData, TemplateId } from '../types/landing'

const EXAMPLE_PROMPTS = [
  'Coffee shop in London',
  'Luxury Hotel',
  'Gym',
  'Hospital',
  'School',
] as const

interface BusinessMatch {
  templateId: TemplateId
  keywords: string[]
  defaultBrand: string
  tagline: string
  heroHeadline: (location?: string, brand?: string) => string
  heroSubheadline: (location?: string) => string
}

const BUSINESS_MATCHES: BusinessMatch[] = [
  {
    templateId: 'coffee-shop',
    keywords: ['coffee', 'cafe', 'café', 'espresso', 'roastery', 'barista'],
    defaultBrand: 'Roast & Co.',
    tagline: 'Artisan coffee',
    heroHeadline: (location) =>
      location ? `London's Finest Coffee Experience` : 'Craft Coffee, Crafted Daily',
    heroSubheadline: (location) =>
      location
        ? `Serving ${location} with single-origin beans and expert baristas.`
        : 'Single-origin beans, expertly roasted and brewed to perfection.',
  },
  {
    templateId: 'travel',
    keywords: ['hotel', 'luxury', 'resort', 'hospitality', 'suite', 'spa'],
    defaultBrand: 'Grand Luxe',
    tagline: 'Luxury hospitality',
    heroHeadline: () => 'Experience Luxury Redefined',
    heroSubheadline: (location) =>
      location
        ? `Five-star accommodations in the heart of ${location}.`
        : 'World-class amenities, exquisite dining, and unforgettable stays.',
  },
  {
    templateId: 'gym',
    keywords: ['gym', 'fitness', 'workout', 'training', 'crossfit', 'yoga studio'],
    defaultBrand: 'Iron Forge Gym',
    tagline: 'Transform your body',
    heroHeadline: () => 'Unleash Your Potential',
    heroSubheadline: (location) =>
      location
        ? `Premium fitness in ${location} with expert coaches and modern equipment.`
        : 'State-of-the-art equipment, expert trainers, and a motivating community.',
  },
  {
    templateId: 'medical',
    keywords: ['hospital', 'clinic', 'medical', 'healthcare', 'doctor', 'health center', 'physician'],
    defaultBrand: 'HealthCare Plus',
    tagline: 'Your health, our priority',
    heroHeadline: () => 'Compassionate Care You Can Trust',
    heroSubheadline: (location) =>
      location
        ? `Trusted healthcare for families across ${location}.`
        : 'Board-certified physicians, modern facilities, and patient-centered care.',
  },
  {
    templateId: 'school',
    keywords: ['school', 'academy', 'education', 'university', 'college', 'learning', 'students'],
    defaultBrand: 'Bright Future Academy',
    tagline: 'Excellence in education',
    heroHeadline: () => "Nurturing Tomorrow's Leaders",
    heroSubheadline: (location) =>
      location
        ? `Quality education for students in ${location} and beyond.`
        : 'STEM-focused programs, small classes, and holistic student development.',
  },
  {
    templateId: 'restaurant',
    keywords: ['restaurant', 'dining', 'bistro', 'kitchen', 'chef', 'cuisine', 'food'],
    defaultBrand: 'Bella Vista',
    tagline: 'Fine dining experience',
    heroHeadline: (location) =>
      location ? `Authentic Cuisine in ${location}` : 'Authentic Italian Cuisine',
    heroSubheadline: () =>
      'Farm-to-table ingredients, handcrafted dishes, and an unforgettable atmosphere.',
  },
  {
    templateId: 'real-estate',
    keywords: ['real estate', 'property', 'realtor', 'homes', 'listings', 'realty'],
    defaultBrand: 'Premier Properties',
    tagline: 'Find your dream home',
    heroHeadline: (location) =>
      location ? `Premium Homes in ${location}` : 'Your Dream Home Awaits',
    heroSubheadline: () => 'Luxury homes, expert agents, and a seamless buying experience.',
  },
  {
    templateId: 'law-firm',
    keywords: ['law', 'legal', 'attorney', 'lawyer', 'solicitor', 'firm'],
    defaultBrand: 'Sterling & Associates',
    tagline: 'Trusted legal counsel',
    heroHeadline: () => 'Experienced Legal Representation',
    heroSubheadline: () =>
      'Serving businesses and individuals with integrity and proven results.',
  },
  {
    templateId: 'ngo',
    keywords: ['ngo', 'nonprofit', 'charity', 'foundation', 'donate', 'volunteer'],
    defaultBrand: 'Hope Foundation',
    tagline: 'Making a difference',
    heroHeadline: () => 'Together We Can Change Lives',
    heroSubheadline: () =>
      'Providing education, clean water, and healthcare to communities in need.',
  },
  {
    templateId: 'startup',
    keywords: ['startup', 'saas', 'software', 'tech', 'app', 'platform'],
    defaultBrand: 'LaunchPad',
    tagline: 'Ship faster',
    heroHeadline: () => 'Launch Your Startup in Days, Not Months',
    heroSubheadline: () =>
      'Validate ideas, build landing pages, and acquire your first customers.',
  },
]

const KNOWN_LOCATIONS = [
  'London',
  'New York',
  'Paris',
  'Tokyo',
  'Dubai',
  'Sydney',
  'Singapore',
  'Berlin',
  'Toronto',
  'Mumbai',
  'Los Angeles',
  'Chicago',
  'San Francisco',
  'Boston',
  'Austin',
]

export function getExamplePrompts(): readonly string[] {
  return EXAMPLE_PROMPTS
}

function normalize(text: string): string {
  return text.toLowerCase().trim()
}

function extractLocation(description: string): string | undefined {
  const inMatch = description.match(/\bin\s+([A-Za-z][A-Za-z\s.-]{1,40})/i)
  if (inMatch) {
    return inMatch[1].trim().replace(/\s+/g, ' ')
  }

  for (const city of KNOWN_LOCATIONS) {
    if (description.toLowerCase().includes(city.toLowerCase())) {
      return city
    }
  }

  return undefined
}

function inferBrandName(description: string, match: BusinessMatch, location?: string): string {
  const cleaned = description
    .replace(/\bin\s+[A-Za-z][A-Za-z\s.-]{1,40}/gi, '')
    .replace(/luxury|premium|best|top|local/gi, '')
    .trim()

  if (cleaned.length >= 3 && cleaned.length <= 40) {
    return cleaned
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }

  if (location && match.templateId === 'coffee-shop') {
    return `${location} Coffee Co.`
  }
  if (location && match.templateId === 'travel') {
    return `Grand ${location} Hotel`
  }
  if (location) {
    return `${location} ${match.defaultBrand.split(' ')[0]}`
  }

  return match.defaultBrand
}

function scoreMatch(description: string, match: BusinessMatch): number {
  const text = normalize(description)
  let score = 0
  for (const keyword of match.keywords) {
    if (text.includes(keyword)) {
      score += keyword.includes(' ') ? 3 : 1
    }
  }
  return score
}

function findBestMatch(description: string): BusinessMatch {
  let best = BUSINESS_MATCHES[0]
  let bestScore = -1

  for (const match of BUSINESS_MATCHES) {
    const score = scoreMatch(description, match)
    if (score > bestScore) {
      bestScore = score
      best = match
    }
  }

  return bestScore > 0 ? best : BUSINESS_MATCHES.find((m) => m.templateId === 'startup')!
}

function customizeConfig(
  base: LandingPageData,
  match: BusinessMatch,
  description: string
): LandingPageData {
  const location = extractLocation(description)
  const brand = inferBrandName(description, match, location)
  const config = structuredClone(base)

  config.template = match.templateId
  config.site = {
    title: brand,
    description: location ? `${match.tagline} in ${location}` : match.tagline,
  }
  config.navbar = {
    ...config.navbar,
    logo: brand,
    ctaText: config.navbar.ctaText ?? 'Get Started',
  }
  config.hero = {
    ...config.hero,
    headline: match.heroHeadline(location, brand),
    subheadline: match.heroSubheadline(location),
  }
  config.footer = {
    ...config.footer,
    copyright: `© 2026 ${brand}. All rights reserved.`,
  }

  if (location && config.testimonials?.[0]) {
    config.testimonials[0] = {
      ...config.testimonials[0],
      message: `Outstanding service in ${location}. Highly recommended!`,
    }
  }

  if (match.templateId === 'travel' && /hotel/i.test(description)) {
    config.navbar.ctaText = 'Book a Stay'
    config.hero.buttonText = 'Reserve Your Suite'
    if (config.pricing?.[0]) {
      config.pricing[0].plan = 'Standard Room'
    }
    if (config.pricing?.[1]) {
      config.pricing[1].plan = 'Luxury Suite'
    }
  }

  if (/hospital/i.test(description)) {
    config.navbar.ctaText = 'Book Appointment'
    config.hero.buttonText = 'Schedule Visit'
  }

  return config
}

export interface AIGenerationResult {
  config: LandingPageData
  templateId: TemplateId
  brand: string
  location?: string
  summary: string
}

export function generateLandingPageFromDescription(
  description: string
): AIGenerationResult {
  const trimmed = description.trim()
  if (!trimmed) {
    throw new Error('Please describe your business')
  }

  const match = findBestMatch(trimmed)
  const location = extractLocation(trimmed)
  const brand = inferBrandName(trimmed, match, location)
  const base = getTemplate(match.templateId).config
  const config = customizeConfig(base, match, trimmed)

  const summary = location
    ? `Generated a ${match.templateId.replace('-', ' ')} page for ${brand} in ${location}.`
    : `Generated a ${match.templateId.replace('-', ' ')} page for ${brand}.`

  return {
    config,
    templateId: match.templateId,
    brand,
    location,
    summary,
  }
}

export function generateLandingPageJSON(description: string): string {
  return JSON.stringify(generateLandingPageFromDescription(description).config, null, 2)
}
