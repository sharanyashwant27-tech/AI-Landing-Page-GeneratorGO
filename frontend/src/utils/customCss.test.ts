import { describe, expect, it } from 'vitest'
import { scopeCssToLandingRoot, validateAndScopeCustomCss } from './customCss'

describe('validateAndScopeCustomCss', () => {
  it('allows empty CSS', () => {
    const result = validateAndScopeCustomCss('   ')
    expect(result.valid).toBe(true)
    expect(result.scopedCss).toBe('')
  })

  it('rejects @import rules', () => {
    const result = validateAndScopeCustomCss('@import url("evil.css"); .hero { color: red; }')
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/@import/i)
  })

  it('rejects external url() resources', () => {
    const result = validateAndScopeCustomCss('.hero { background: url(https://evil.test/x.png); }')
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/External url/i)
  })

  it('scopes valid CSS to the landing page root', () => {
    const result = validateAndScopeCustomCss('.hero h1 { color: red; }')
    expect(result.valid).toBe(true)
    expect(result.scopedCss).toContain('[data-landing-page-root] .hero h1')
  })
})

describe('scopeCssToLandingRoot', () => {
  it('rewrites :root selectors to the landing scope', () => {
    const scoped = scopeCssToLandingRoot(':root { --accent: red; }')
    expect(scoped).toContain('[data-landing-page-root]')
    expect(scoped).not.toContain(':root')
  })
})
