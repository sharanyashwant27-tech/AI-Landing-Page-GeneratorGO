import { describe, expect, it } from 'vitest'
import { defaultLandingConfig } from '../data/defaultConfig'
import { formatValidationErrors, validateLandingPageJson } from './validation'

describe('validateLandingPageJson', () => {
  it('accepts a valid default configuration', () => {
    const json = JSON.stringify(defaultLandingConfig)
    const result = validateLandingPageJson(json)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
    expect(result.data?.site.title).toBe('AI Company')
  })

  it('rejects invalid JSON syntax', () => {
    const result = validateLandingPageJson('{ invalid')

    expect(result.valid).toBe(false)
    expect(result.data).toBeNull()
    expect(result.errors[0].path).toBe('root')
    expect(result.errors[0].message).toMatch(/Invalid JSON syntax/i)
  })

  it('rejects missing hero headline', () => {
    const invalid = {
      ...defaultLandingConfig,
      hero: { ...defaultLandingConfig.hero, headline: '' },
    }
    const result = validateLandingPageJson(JSON.stringify(invalid))

    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.message.includes('hero title'))).toBe(true)
  })

  it('rejects unknown top-level properties', () => {
    const invalid = {
      ...defaultLandingConfig,
      unknownSection: { foo: 'bar' },
    }
    const result = validateLandingPageJson(JSON.stringify(invalid))

    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.message.includes('Unknown property'))).toBe(true)
  })
})

describe('formatValidationErrors', () => {
  it('returns empty string when there are no errors', () => {
    expect(formatValidationErrors([])).toBe('')
  })

  it('returns a single error message', () => {
    expect(formatValidationErrors([{ path: 'hero.headline', message: 'Missing hero title' }])).toBe(
      'Missing hero title',
    )
  })

  it('summarizes multiple errors', () => {
    expect(
      formatValidationErrors([
        { path: 'hero.headline', message: 'Missing hero title' },
        { path: 'footer', message: 'Missing footer section' },
      ]),
    ).toBe('2 validation issues found')
  })
})
