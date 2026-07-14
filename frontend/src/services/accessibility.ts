import type { LandingPageData } from '../types/landing'

export interface AccessibilityConfig {
  ariaLabels?: boolean
  keyboardNavigation?: boolean
  highContrast?: boolean
  focusIndicators?: boolean
  screenReaders?: boolean
  skipLink?: boolean
  reduceMotion?: boolean
}

export const DEFAULT_ACCESSIBILITY: Required<AccessibilityConfig> = {
  ariaLabels: true,
  keyboardNavigation: true,
  highContrast: false,
  focusIndicators: true,
  screenReaders: true,
  skipLink: true,
  reduceMotion: false,
}

export function resolveAccessibility(
  config?: AccessibilityConfig
): Required<AccessibilityConfig> {
  return {
    ...DEFAULT_ACCESSIBILITY,
    ...config,
  }
}

export function applyAccessibilityToJson(
  jsonText: string,
  accessibility: AccessibilityConfig
): string {
  const data = JSON.parse(jsonText) as LandingPageData
  data.accessibility = resolveAccessibility(accessibility)
  return JSON.stringify(data, null, 2)
}

export function generateAccessibilityCss(
  a11y: Required<AccessibilityConfig>
): string {
  const parts: string[] = [
    `:focus-visible { outline: ${a11y.focusIndicators ? '3px solid #facc15' : '2px solid currentColor'}; outline-offset: 3px; }`,
    `.sr-only { position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0; }`,
    `.sr-only:focus, .sr-only:focus-visible { position:static;width:auto;height:auto;padding:0.75rem 1rem;margin:0;overflow:visible;clip:auto;white-space:normal; }`,
    `a.skip-link { position:absolute;left:1rem;top:1rem;z-index:100;transform:translateY(-150%); }`,
    `a.skip-link:focus { transform:none; background:#1d4ed8; color:#fff; border-radius:0.75rem; padding:0.75rem 1rem; font-weight:600; }`,
  ]

  if (a11y.highContrast) {
    parts.push(`
body { background:#000 !important; color:#fff !important; }
a, button { color:#fff !important; }
.btn, .btn-glow, button.btn { background:#fff !important; color:#000 !important; border:2px solid #fff !important; }
.card, .glass-card, nav, footer { background:#111 !important; border:2px solid #fff !important; color:#fff !important; }
.muted { color:#e5e5e5 !important; }
:focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 3px !important; }
`)
  }

  if (a11y.reduceMotion) {
    parts.push(`
@media (prefers-reduced-motion: reduce), (min-width:0) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`)
  }

  return parts.join('\n')
}

export const KEYBOARD_SHORTCUTS = [
  { keys: 'Tab', description: 'Move focus forward' },
  { keys: 'Shift + Tab', description: 'Move focus backward' },
  { keys: 'Enter / Space', description: 'Activate buttons and toggles' },
  { keys: 'Escape', description: 'Close menus and dialogs' },
  { keys: 'Arrow keys', description: 'Reorder sections (drag handles)' },
  { keys: '?', description: 'Toggle keyboard help (when focused in builder)' },
] as const
