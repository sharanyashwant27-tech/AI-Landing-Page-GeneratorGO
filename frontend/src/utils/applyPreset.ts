import type { ThemePreset } from '../themes/themePresets'
import { getPreset } from '../themes/themePresets'

export function applyPresetToJson(jsonText: string, preset: ThemePreset): string {
  try {
    const data = JSON.parse(jsonText) as {
      theme?: {
        preset?: string
        mode?: string
        primaryColor?: string
        secondaryColor?: string
        accentColor?: string
        fontFamily?: string
        fontUrl?: string
      }
    }
    const def = getPreset(preset)
    const previous = data.theme ?? {}

    data.theme = {
      preset,
      mode: def.mode,
      primaryColor: def.primaryColor,
      secondaryColor: def.secondaryColor,
      accentColor: def.accentColor,
      ...(previous.fontFamily ? { fontFamily: previous.fontFamily } : {}),
      ...(previous.fontUrl ? { fontUrl: previous.fontUrl } : {}),
    }

    return JSON.stringify(data, null, 2)
  } catch {
    return jsonText
  }
}

export function getCurrentPreset(jsonText: string): ThemePreset {
  try {
    const data = JSON.parse(jsonText) as { theme?: { preset?: string } }
    const preset = data.theme?.preset
    if (preset === 'corporate' || preset === 'startup' || preset === 'portfolio' ||
        preset === 'agency' || preset === 'medical' || preset === 'restaurant' ||
        preset === 'real-estate' || preset === 'education' || preset === 'saas' ||
        preset === 'finance') {
      return preset
    }
    return 'saas'
  } catch {
    return 'saas'
  }
}
