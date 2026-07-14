import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RectangleStackIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import { TEMPLATE_LIBRARY, type TemplateId } from '../data/templates'
import type { BuilderTheme } from '../hooks/useBuilderTheme'

interface Props {
  currentTemplate: TemplateId | null
  onSelect: (id: TemplateId) => void
  builderTheme: BuilderTheme
}

export default function TemplateSelector({
  currentTemplate,
  onSelect,
  builderTheme,
}: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isDark = builderTheme === 'dark'
  const active = TEMPLATE_LIBRARY.find((t) => t.id === currentTemplate)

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
        aria-label="Select landing page template"
        className="builder-btn builder-btn-ghost flex items-center gap-1.5 rounded-xl px-2.5 py-2"
      >
        <RectangleStackIcon className="h-4 w-4" />
        <span className="hidden max-w-24 truncate sm:inline">
          {active?.label ?? 'Templates'}
        </span>
        <ChevronDownIcon className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl ${
              isDark ? 'border-white/10 bg-slate-900/95' : 'border-slate-200 bg-white/95'
            }`}
          >
            <div className={`border-b px-4 py-3 ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Template Library
              </p>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {TEMPLATE_LIBRARY.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    onSelect(template.id)
                    setOpen(false)
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    currentTemplate === template.id
                      ? isDark
                        ? 'bg-indigo-500/20'
                        : 'bg-indigo-50'
                      : isDark
                        ? 'hover:bg-white/5'
                        : 'hover:bg-slate-50'
                  }`}
                >
                  <div
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${template.config.theme?.primaryColor ?? '#6366f1'}, ${template.config.theme?.secondaryColor ?? '#8b5cf6'})`,
                    }}
                  >
                    {template.label.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={`text-sm font-medium ${
                          isDark ? 'text-slate-200' : 'text-slate-800'
                        }`}
                      >
                        {template.label}
                      </p>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          isDark ? 'bg-white/10 text-slate-400' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {template.category}
                      </span>
                    </div>
                    <p
                      className={`truncate text-xs ${
                        isDark ? 'text-slate-500' : 'text-slate-500'
                      }`}
                    >
                      {template.description}
                    </p>
                  </div>
                  {currentTemplate === template.id && (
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
