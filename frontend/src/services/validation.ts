import Ajv, { type ErrorObject } from 'ajv'
import addFormats from 'ajv-formats'
import landingPageSchema from '@shared/schemas/landing-page.schema.json'
import type { LandingPageData } from '../types/landing'

export interface ValidationError {
  path: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  data: LandingPageData | null
  errors: ValidationError[]
}

const SECTION_LABELS: Record<string, string> = {
  site: 'site',
  navbar: 'navbar',
  hero: 'hero',
  features: 'features',
  statistics: 'statistics',
  gallery: 'gallery',
  video: 'video',
  pricing: 'pricing',
  faq: 'FAQ',
  testimonials: 'testimonials',
  cta: 'CTA',
  footer: 'footer',
  theme: 'theme',
}

const IMAGE_PATHS = new Set(['hero.image', 'video.url', 'video.thumbnail'])

function toFieldPath(instancePath: string): string {
  if (!instancePath || instancePath === '/') return 'root'
  return instancePath.replace(/^\//, '').replace(/\//g, '.')
}

function isImagePath(field: string): boolean {
  if (IMAGE_PATHS.has(field)) return true
  return /^gallery\.images\.\d+\.src$/.test(field)
}

function sectionFromPath(field: string): string | null {
  const top = field.split('.')[0]
  return SECTION_LABELS[top] ? top : null
}

function formatAjvError(error: ErrorObject): ValidationError {
  const field = toFieldPath(error.instancePath)
  const missing = error.params?.missingProperty as string | undefined

  // Required property missing
  if (error.keyword === 'required') {
    const parent = field === 'root' ? '' : field
    const prop = missing ?? 'property'

    if (parent === 'hero' && prop === 'headline') {
      return { path: field, message: 'Missing hero title' }
    }
    if (parent === '' && SECTION_LABELS[prop]) {
      return { path: field, message: `Required property missing: ${SECTION_LABELS[prop]} section` }
    }
    if (parent === 'pricing' || (field === 'pricing' && prop)) {
      return { path: field, message: 'Missing pricing section' }
    }
    if (parent) {
      return { path: field, message: `Required property missing: ${parent}.${prop}` }
    }
    return { path: field, message: `Required property missing: ${prop}` }
  }

  // Empty hero title
  if (field === 'hero.headline' && error.keyword === 'minLength') {
    return { path: field, message: 'Missing hero title' }
  }

  // Pricing section empty or invalid
  if (field === 'pricing' && (error.keyword === 'minItems' || error.keyword === 'type')) {
    return { path: field, message: 'Missing pricing section' }
  }

  // Image / media URL validation
  if (
    isImagePath(field) &&
    (error.keyword === 'format' || error.keyword === 'pattern' || error.keyword === 'minLength')
  ) {
    return { path: field, message: 'Invalid image URL' }
  }

  if (field.endsWith('.src') && (error.keyword === 'format' || error.keyword === 'pattern')) {
    return { path: field, message: 'Invalid image URL' }
  }

  // Section-level empty arrays
  if (error.keyword === 'minItems') {
    const section = sectionFromPath(field)
    if (section) {
      return { path: field, message: `Missing ${SECTION_LABELS[section]} section` }
    }
  }

  // Empty required string fields
  if (error.keyword === 'minLength') {
    const label = field.replace(/\./g, ' ')
    return { path: field, message: `Missing ${label}` }
  }

  // Unknown properties
  if (error.keyword === 'additionalProperties') {
    const extra = error.params?.additionalProperty as string
    return { path: field, message: `Unknown property: ${extra}` }
  }

  // Enum violations
  if (error.keyword === 'enum') {
    const allowed = (error.params?.allowedValues as string[]).join(', ')
    return { path: field, message: `Invalid value — must be one of: ${allowed}` }
  }

  // Type errors
  if (error.keyword === 'type') {
    const section = sectionFromPath(field)
    if (section && field === section) {
      return { path: field, message: `Missing ${SECTION_LABELS[section]} section` }
    }
  }

  return {
    path: field,
    message: error.message ?? 'Invalid value',
  }
}

function dedupeErrors(errors: ValidationError[]): ValidationError[] {
  const seen = new Set<string>()
  return errors.filter((e) => {
    const key = `${e.path}:${e.message}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const ajv = new Ajv({
  allErrors: true,
  verbose: true,
  strict: false,
})

addFormats(ajv)

const validateSchema = ajv.compile(landingPageSchema)

export function validateLandingPageJson(jsonText: string): ValidationResult {
  let parsed: unknown

  try {
    parsed = JSON.parse(jsonText)
  } catch (e) {
    return {
      valid: false,
      data: null,
      errors: [{ path: 'root', message: `Invalid JSON syntax: ${(e as Error).message}` }],
    }
  }

  const valid = validateSchema(parsed)

  if (!valid) {
    const errors = dedupeErrors((validateSchema.errors ?? []).map(formatAjvError))
    return { valid: false, data: null, errors }
  }

  return {
    valid: true,
    data: parsed as LandingPageData,
    errors: [],
  }
}

export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) return ''
  if (errors.length === 1) return errors[0].message
  return `${errors.length} validation issues found`
}
