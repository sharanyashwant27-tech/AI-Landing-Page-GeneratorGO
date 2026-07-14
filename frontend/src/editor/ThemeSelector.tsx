import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SwatchIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import { THEME_PRESETS, type ThemePreset } from '../themes/themePresets'
import type { BuilderTheme } from '../hooks/useBuilderTheme'

interface Props {
  currentPreset: ThemePreset
  onSelect: (preset: ThemePreset) => void
  builderTheme: BuilderTheme
}

export default function ThemeSelector({ currentPreset, onSelect, builderTheme }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isDark = builderTheme === 'dark'
  const active = THEME_PRESETS.find((p) => p.id === currentPreset)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select industry theme"
        className="builder-btn builder-btn-ghost flex items-center gap-1.5 rounded-xl px-2.5 py-2"
      >
        <SwatchIcon className="h-4 w-4" />
        <span className="hidden max-w-20 truncate sm:inline">{active?.label ?? 'Theme'}</span>
        <ChevronDownIcon className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl ${
              isDark ? 'border-white/10 bg-slate-900/95' : 'border-slate-200 bg-white/95'
            }`}
          >
            <div className={`border-b px-4 py-3 ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
              <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Industry Themes
              </p>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    onSelect(preset.id)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    currentPreset === preset.id
                      ? isDark
                        ? 'bg-indigo-500/20'
                        : 'bg-indigo-50'
                      : isDark
                        ? 'hover:bg-white/5'
                        : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex shrink-0 gap-0.5">
                    <span
                      className="h-5 w-5 rounded-l-md"
                      style={{ backgroundColor: preset.primaryColor }}
                    />
                    <span
                      className="h-5 w-5"
                      style={{ backgroundColor: preset.secondaryColor }}
                    />
                    <span
                      className="h-5 w-5 rounded-r-md"
                      style={{ backgroundColor: preset.accentColor }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {preset.label}
                    </p>
                    <p className={`truncate text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      {preset.description}
                    </p>
                  </div>
                  {currentPreset === preset.id && (
                    <span className="text-xs font-medium text-indigo-400">Active</span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
