import type { ThemePreset } from './themePresets'
import { getPreset } from './themePresets'
export type ThemeMode = 'dark' | 'light'

export interface PageThemeConfig {
  preset?: ThemePreset
  mode?: ThemeMode
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  fontFamily?: string
  fontUrl?: string
}

export interface PageTheme {
  preset: ThemePreset
  presetLabel: string
  mode: ThemeMode
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  textColor: string
  mutedColor: string
  glassBg: string
  glassBorder: string
  cardBg: string
  cardHover: string
  shadowColor: string
  gradientFrom: string
  gradientTo: string
  fontFamily: string
  fontUrl?: string
}

function modeTokens(mode: ThemeMode, bg: string, text: string) {
  const isDark = mode === 'dark'
  return {
    backgroundColor: bg,
    textColor: text,
    mutedColor: isDark ? 'rgba(226, 232, 240, 0.82)' : 'rgba(51, 65, 85, 0.9)',
    glassBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.72)',
    glassBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.9)',
    cardBg: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.85)',
    cardHover: isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 255, 255, 0.95)',
  }
}

export function resolvePageTheme(config?: PageThemeConfig): PageTheme {
  const presetDef = getPreset(config?.preset ?? 'saas')
  const mode = config?.mode ?? presetDef.mode
  const primaryColor = config?.primaryColor ?? presetDef.primaryColor
  const secondaryColor = config?.secondaryColor ?? presetDef.secondaryColor
  const accentColor = config?.accentColor ?? presetDef.accentColor

  const darkBg = '#0b0f1a'
  const darkText = '#f1f5f9'
  const lightBg = '#f8fafc'
  const lightText = '#0f172a'

  const bg =
    mode === presetDef.mode ? presetDef.backgroundColor : mode === 'dark' ? darkBg : lightBg
  const text =
    mode === presetDef.mode ? presetDef.textColor : mode === 'dark' ? darkText : lightText

  const tokens = modeTokens(mode, bg, text)

  return {
    preset: presetDef.id,
    presetLabel: presetDef.label,
    mode,
    primaryColor,
    secondaryColor,
    accentColor,
    ...tokens,
    shadowColor: `${primaryColor}26`,
    gradientFrom: primaryColor,
    gradientTo: secondaryColor,
    fontFamily: config?.fontFamily ?? presetDef.fontFamily,
    fontUrl: config?.fontUrl,
  }
}

export {
  fadeUp,
  fadeIn,
  scaleIn,
  slideInLeft,
  slideInRight,
} from '../utils/animations'
