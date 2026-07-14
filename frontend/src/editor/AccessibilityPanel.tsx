import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckIcon,
  ChevronDownIcon,
  EyeIcon,
  HandRaisedIcon,
  SpeakerWaveIcon,
  CursorArrowRaysIcon,
  CommandLineIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { AccessibilityPrefs } from '../hooks/useAccessibility'
import type { LandingPageData } from '../types/landing'
import {
  applyAccessibilityToJson,
  KEYBOARD_SHORTCUTS,
  resolveAccessibility,
  type AccessibilityConfig,
} from '../services/accessibility'

interface Props {
  builderTheme: BuilderTheme
  prefs: AccessibilityPrefs
  onTogglePref: (key: keyof AccessibilityPrefs) => void
  data: LandingPageData | null
  jsonText: string
  disabled?: boolean
  onUpdated: (json: string, message: string) => void
  announcement: string
}

const FEATURES: {
  id: keyof AccessibilityConfig
  label: string
  description: string
  icon: typeof EyeIcon
}[] = [
  {
    id: 'ariaLabels',
    label: 'ARIA labels',
    description: 'Semantic names for controls, landmarks, and icons',
    icon: SpeakerWaveIcon,
  },
  {
    id: 'keyboardNavigation',
    label: 'Keyboard navigation',
    description: 'Full Tab / Enter / Escape support in builder & page',
    icon: CommandLineIcon,
  },
  {
    id: 'highContrast',
    label: 'High contrast',
    description: 'Strong black/white surfaces and yellow focus rings',
    icon: EyeIcon,
  },
  {
    id: 'focusIndicators',
    label: 'Focus indicators',
    description: 'Visible outline on every keyboard-focused control',
    icon: CursorArrowRaysIcon,
  },
  {
    id: 'screenReaders',
    label: 'Screen readers',
    description: 'Skip link, live regions, and sr-only helpers',
    icon: HandRaisedIcon,
  },
]

export default function AccessibilityPanel({
  builderTheme,
  prefs,
  onTogglePref,
  data,
  jsonText,
  disabled = false,
  onUpdated,
  announcement,
}: Props) {
  const [open, setOpen] = useState(false)
  const isDark = builderTheme === 'dark'
  const pageA11y = resolveAccessibility(data?.accessibility)

  const syncToJson = (patch: Partial<AccessibilityConfig>) => {
    if (!data || disabled) return
    const next = resolveAccessibility({ ...pageA11y, ...patch })
    const json = applyAccessibilityToJson(jsonText, next)
    onUpdated(json, 'Accessibility settings saved to JSON')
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
          <HandRaisedIcon className="h-4 w-4 text-fuchsia-400" aria-hidden />
          Accessibility
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-4 pb-4"
        >
          <p className="mb-3 text-xs text-slate-500">
            Support: ARIA labels, keyboard navigation, high contrast, focus indicators, and screen readers.
          </p>

          <div className="mb-3 space-y-2" role="group" aria-label="Builder accessibility preferences">
            {(
              [
                ['highContrast', 'High contrast mode'],
                ['enhancedFocus', 'Enhanced focus indicators'],
                ['reduceMotion', 'Reduce motion'],
                ['screenReaderHints', 'Screen reader announcements'],
                ['keyboardHelp', 'Show keyboard shortcuts'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                  isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'
                }`}
              >
                <span>{label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs[key]}
                  aria-label={label}
                  onClick={() => onTogglePref(key)}
                  className={`relative h-5 w-9 rounded-full transition ${
                    prefs[key] ? 'bg-fuchsia-500' : isDark ? 'bg-white/20' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
                      prefs[key] ? 'left-4' : 'left-0.5'
                    }`}
                  />
                </button>
              </label>
            ))}
          </div>

          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Landing page export support
          </p>
          <div className="mb-3 space-y-1.5">
            {FEATURES.map((feature) => {
              const enabled = pageA11y[feature.id]
              const Icon = feature.icon
              return (
                <button
                  key={feature.id}
                  type="button"
                  disabled={disabled || !data}
                  onClick={() => syncToJson({ [feature.id]: !enabled })}
                  className={`flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    enabled
                      ? isDark
                        ? 'border-fuchsia-400/40 bg-fuchsia-500/10'
                        : 'border-fuchsia-300 bg-fuchsia-50'
                      : isDark
                        ? 'border-white/10 bg-white/5'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-400" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      {feature.label}
                      {enabled && <CheckIcon className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-500">
                      {feature.description}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {prefs.keyboardHelp && (
            <div
              className={`rounded-xl border p-3 ${
                isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Keyboard navigation
              </p>
              <ul className="space-y-1 text-[11px] text-slate-500">
                {KEYBOARD_SHORTCUTS.map((item) => (
                  <li key={item.keys} className="flex justify-between gap-3">
                    <kbd
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        isDark ? 'bg-white/10 text-slate-300' : 'bg-white text-slate-700'
                      }`}
                    >
                      {item.keys}
                    </kbd>
                    <span className="text-right">{item.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {prefs.screenReaderHints && announcement && (
            <p className="mt-2 text-[10px] text-slate-500" aria-hidden>
              Last announcement: {announcement}
            </p>
          )}
        </motion.div>
      )}
    </div>
  )
}
