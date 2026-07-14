export interface FontOption {
  id: string
  label: string
  fontFamily: string
  fontUrl?: string
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'system',
    label: 'System UI',
    fontFamily:
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'inter',
    label: 'Inter',
    fontFamily: '"Inter", system-ui, sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
  },
  {
    id: 'poppins',
    label: 'Poppins',
    fontFamily: '"Poppins", system-ui, sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap',
  },
  {
    id: 'space-grotesk',
    label: 'Space Grotesk',
    fontFamily: '"Space Grotesk", system-ui, sans-serif',
    fontUrl:
      'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap',
  },
  {
    id: 'dm-sans',
    label: 'DM Sans',
    fontFamily: '"DM Sans", system-ui, sans-serif',
    fontUrl: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    fontFamily: '"Playfair Display", Georgia, serif',
    fontUrl:
      'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&display=swap',
  },
  {
    id: 'source-serif',
    label: 'Source Serif',
    fontFamily: '"Source Serif 4", Georgia, serif',
    fontUrl:
      'https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;600;700&display=swap',
  },
  {
    id: 'mono',
    label: 'JetBrains Mono',
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    fontUrl:
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap',
  },
]

export function findFontOption(fontFamily?: string): FontOption {
  if (!fontFamily) return FONT_OPTIONS[0]
  return (
    FONT_OPTIONS.find((option) => option.fontFamily === fontFamily) ??
    FONT_OPTIONS.find((option) => fontFamily.includes(option.label)) ??
    FONT_OPTIONS[0]
  )
}
