import type { ThemeMode } from './theme'

export type ThemePreset =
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

export interface ThemePresetDefinition {
  id: ThemePreset
  label: string
  description: string
  mode: ThemeMode
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  textColor: string
  fontFamily: string
}

export const THEME_PRESETS: ThemePresetDefinition[] = [
  {
    id: 'corporate',
    label: 'Corporate',
    description: 'Professional navy tones for enterprises',
    mode: 'light',
    primaryColor: '#1e40af',
    secondaryColor: '#1e3a8a',
    accentColor: '#3b82f6',
    backgroundColor: '#f1f5f9',
    textColor: '#0f172a',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'startup',
    label: 'Startup',
    description: 'Bold and energetic for fast-growing teams',
    mode: 'dark',
    primaryColor: '#8b5cf6',
    secondaryColor: '#6366f1',
    accentColor: '#22d3ee',
    backgroundColor: '#0b0f1a',
    textColor: '#f1f5f9',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    description: 'Minimal monochrome with warm accent',
    mode: 'light',
    primaryColor: '#18181b',
    secondaryColor: '#3f3f46',
    accentColor: '#f59e0b',
    backgroundColor: '#fafafa',
    textColor: '#18181b',
    fontFamily: "'Georgia', 'Times New Roman', serif",
  },
  {
    id: 'agency',
    label: 'Agency',
    description: 'Creative gradients for design studios',
    mode: 'dark',
    primaryColor: '#f43f5e',
    secondaryColor: '#ec4899',
    accentColor: '#fbbf24',
    backgroundColor: '#0c0a09',
    textColor: '#fafaf9',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'medical',
    label: 'Medical',
    description: 'Calm teal palette for healthcare',
    mode: 'light',
    primaryColor: '#0d9488',
    secondaryColor: '#0891b2',
    accentColor: '#14b8a6',
    backgroundColor: '#f0fdfa',
    textColor: '#134e4a',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    description: 'Warm appetizing reds and ambers',
    mode: 'dark',
    primaryColor: '#dc2626',
    secondaryColor: '#ea580c',
    accentColor: '#fbbf24',
    backgroundColor: '#1c1917',
    textColor: '#fef3c7',
    fontFamily: "'Georgia', serif",
  },
  {
    id: 'real-estate',
    label: 'Real Estate',
    description: 'Trustworthy greens with gold accents',
    mode: 'light',
    primaryColor: '#059669',
    secondaryColor: '#0d9488',
    accentColor: '#d97706',
    backgroundColor: '#f0fdf4',
    textColor: '#14532d',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'education',
    label: 'Education',
    description: 'Friendly blues for schools and courses',
    mode: 'light',
    primaryColor: '#2563eb',
    secondaryColor: '#4f46e5',
    accentColor: '#f97316',
    backgroundColor: '#eff6ff',
    textColor: '#1e3a8a',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'saas',
    label: 'SaaS',
    description: 'Modern indigo for software products',
    mode: 'dark',
    primaryColor: '#818cf8',
    secondaryColor: '#a78bfa',
    accentColor: '#22d3ee',
    backgroundColor: '#0b0f1a',
    textColor: '#f1f5f9',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: 'finance',
    label: 'Finance',
    description: 'Secure greens and deep navy',
    mode: 'dark',
    primaryColor: '#10b981',
    secondaryColor: '#1e3a5f',
    accentColor: '#34d399',
    backgroundColor: '#0a0f1a',
    textColor: '#ecfdf5',
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
]

export function getPreset(id: ThemePreset): ThemePresetDefinition {
  return THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS.find((p) => p.id === 'saas')!
}

export function isValidPreset(id: string): id is ThemePreset {
  return THEME_PRESETS.some((p) => p.id === id)
}
