import { useEffect, useMemo, useState } from 'react'
import { ChevronDownIcon, SwatchIcon } from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { LandingPageData } from '../types/landing'
import { FONT_OPTIONS, findFontOption } from '../utils/fonts'
import { generatePalette, parseHueFromHex } from '../utils/colorPalette'
import { validateAndScopeCustomCss } from '../utils/customCss'

interface Props {
  builderTheme: BuilderTheme
  data: LandingPageData | null
  jsonText: string
  disabled?: boolean
  onUpdated: (json: string, message: string) => void
}

function patchTheme(
  jsonText: string,
  patch: Partial<NonNullable<LandingPageData['theme']>>
): string | null {
  try {
    const data = JSON.parse(jsonText) as LandingPageData
    data.theme = { ...(data.theme ?? {}), ...patch }
    return JSON.stringify(data, null, 2)
  } catch {
    return null
  }
}

export default function DesignPanel({
  builderTheme,
  data,
  jsonText,
  disabled = false,
  onUpdated,
}: Props) {
  const [open, setOpen] = useState(true)
  const [cssDraft, setCssDraft] = useState(data?.customCss ?? '')
  const [cssError, setCssError] = useState<string | null>(null)
  const isDark = builderTheme === 'dark'

  useEffect(() => {
    setCssDraft(data?.customCss ?? '')
  }, [data?.customCss])

  const pageMode = data?.theme?.mode ?? 'dark'
  const currentFont = useMemo(
    () => findFontOption(data?.theme?.fontFamily),
    [data?.theme?.fontFamily]
  )

  const applyJson = (next: string | null, message: string) => {
    if (!next) return
    onUpdated(next, message)
  }

  const togglePageMode = () => {
    if (disabled) return
    const nextMode = pageMode === 'dark' ? 'light' : 'dark'
    applyJson(patchTheme(jsonText, { mode: nextMode }), `Page theme set to ${nextMode}`)
  }

  const applyFont = (id: string) => {
    if (disabled) return
    const font = FONT_OPTIONS.find((option) => option.id === id) ?? FONT_OPTIONS[0]
    applyJson(
      patchTheme(jsonText, {
        fontFamily: font.fontFamily,
        fontUrl: font.fontUrl,
      }),
      `Font set to ${font.label}`
    )
  }

  const applyPalette = () => {
    if (disabled) return
    const seed = data?.theme?.primaryColor
      ? parseHueFromHex(data.theme.primaryColor) ?? undefined
      : undefined
    const palette = generatePalette(seed != null ? seed + 40 : undefined)
    applyJson(patchTheme(jsonText, palette), 'Color palette updated')
  }

  const applyCustomCss = () => {
    if (disabled) return
    const result = validateAndScopeCustomCss(cssDraft)
    if (!result.valid) {
      setCssError(result.error ?? 'Invalid CSS')
      return
    }
    setCssError(null)
    try {
      const parsed = JSON.parse(jsonText) as LandingPageData
      parsed.customCss = cssDraft.trim()
      applyJson(JSON.stringify(parsed, null, 2), 'Custom CSS saved')
    } catch {
      setCssError('Could not update JSON')
    }
  }

  return (
    <div className={`border-b ${isDark ? 'border-white/5' : 'border-slate-200/80'}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition ${
          isDark ? 'hover:bg-white/5' : 'hover:bg-indigo-50/60'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <SwatchIcon className="h-4 w-4 text-pink-400" />
          Design
        </span>
        <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="space-y-4 px-4 pb-4">
          <div>
            <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Page theme
            </p>
            <button
              type="button"
              disabled={disabled}
              onClick={togglePageMode}
              className="builder-btn builder-btn-ghost w-full justify-center"
            >
              Switch to {pageMode === 'dark' ? 'Light' : 'Dark'} page
            </button>
          </div>

          <div>
            <label
              htmlFor="font-picker"
              className={`mb-2 block text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
            >
              Font
            </label>
            <select
              id="font-picker"
              disabled={disabled}
              value={currentFont.id}
              onChange={(e) => applyFont(e.target.value)}
              className="builder-input w-full"
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Color palette
            </p>
            <div className="mb-2 flex gap-2">
              {[
                data?.theme?.primaryColor ?? '#6366f1',
                data?.theme?.secondaryColor ?? '#8b5cf6',
                data?.theme?.accentColor ?? '#22d3ee',
              ].map((color) => (
                <span
                  key={color}
                  className="h-8 flex-1 rounded-lg border border-white/10"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <button
              type="button"
              disabled={disabled}
              onClick={applyPalette}
              className="builder-btn builder-btn-ghost w-full justify-center"
            >
              Generate palette
            </button>
          </div>

          <div>
            <label
              htmlFor="custom-css"
              className={`mb-2 block text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
            >
              Custom CSS
            </label>
            <textarea
              id="custom-css"
              value={cssDraft}
              disabled={disabled}
              onChange={(e) => {
                setCssDraft(e.target.value)
                setCssError(null)
              }}
              rows={5}
              spellCheck={false}
              placeholder={'.hero-title { letter-spacing: -0.02em; }'}
              className="builder-input w-full resize-y font-mono text-xs"
            />
            {cssError && <p className="mt-1 text-xs text-red-400">{cssError}</p>}
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={applyCustomCss}
                className="builder-btn builder-btn-ghost flex-1 justify-center"
              >
                Apply CSS
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setCssDraft('')
                  setCssError(null)
                  try {
                    const parsed = JSON.parse(jsonText) as LandingPageData
                    delete parsed.customCss
                    applyJson(JSON.stringify(parsed, null, 2), 'Custom CSS cleared')
                  } catch {
                    /* ignore */
                  }
                }}
                className="builder-btn builder-btn-ghost justify-center px-3"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
