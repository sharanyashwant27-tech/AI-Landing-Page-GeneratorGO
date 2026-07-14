const MAX_CSS_LENGTH = 100_000

export interface CssValidationResult {
  valid: boolean
  error?: string
  scopedCss: string
}

export function validateAndScopeCustomCss(css: string): CssValidationResult {
  const trimmed = css.trim()
  if (!trimmed) {
    return { valid: true, scopedCss: '' }
  }

  if (trimmed.length > MAX_CSS_LENGTH) {
    return {
      valid: false,
      error: `Custom CSS must be ${MAX_CSS_LENGTH.toLocaleString()} characters or fewer`,
      scopedCss: '',
    }
  }

  if (/@import/i.test(trimmed)) {
    return { valid: false, error: '@import is not allowed', scopedCss: '' }
  }

  if (/javascript\s*:/i.test(trimmed) || /expression\s*\(/i.test(trimmed)) {
    return { valid: false, error: 'Unsafe CSS expressions are not allowed', scopedCss: '' }
  }

  if (/url\s*\(\s*['"]?\s*https?:/i.test(trimmed) || /url\s*\(\s*['"]?\s*\/\//i.test(trimmed)) {
    return {
      valid: false,
      error: 'External url() resources are not allowed',
      scopedCss: '',
    }
  }

  return { valid: true, scopedCss: scopeCssToLandingRoot(trimmed) }
}

export function scopeCssToLandingRoot(css: string): string {
  const scope = '[data-landing-page-root]'
  let output = ''
  let i = 0
  let buffer = ''
  let depth = 0
  let inString: '"' | "'" | null = null

  while (i < css.length) {
    const char = css[i]
    const prev = css[i - 1]

    if (inString) {
      buffer += char
      if (char === inString && prev !== '\\') inString = null
      i++
      continue
    }

    if (char === '"' || char === "'") {
      inString = char
      buffer += char
      i++
      continue
    }

    if (char === '{') {
      if (depth === 0) {
        const selector = buffer.trim()
        buffer = ''
        if (selector.startsWith('@')) {
          output += `${selector}{`
        } else if (!selector) {
          output += `${scope}{`
        } else {
          const scoped = selector
            .split(',')
            .map((part) => {
              const trimmed = part.trim()
              if (!trimmed) return scope
              if (trimmed === ':root' || trimmed === 'html' || trimmed === 'body') {
                return scope
              }
              if (trimmed.startsWith(scope)) return trimmed
              return `${scope} ${trimmed}`
            })
            .join(', ')
          output += `${scoped}{`
        }
      } else {
        output += `{`
      }
      depth++
      i++
      continue
    }

    if (char === '}') {
      depth = Math.max(0, depth - 1)
      output += '}'
      buffer = ''
      i++
      continue
    }

    if (depth === 0) {
      buffer += char
    } else {
      output += char
    }
    i++
  }

  return output + buffer
}
