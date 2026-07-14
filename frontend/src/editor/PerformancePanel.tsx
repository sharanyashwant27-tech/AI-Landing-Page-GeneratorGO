import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BoltIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { LandingPageData } from '../types/landing'
import {
  analyzeLighthouseReadiness,
  applyPerformanceOptimizations,
} from '../services/performanceOptimizer'

interface Props {
  builderTheme: BuilderTheme
  data: LandingPageData | null
  jsonText: string
  disabled?: boolean
  onUpdated: (json: string, message: string) => void
}

export default function PerformancePanel({
  builderTheme,
  data,
  jsonText,
  disabled = false,
  onUpdated,
}: Props) {
  const [open, setOpen] = useState(false)
  const [optimizing, setOptimizing] = useState(false)
  const isDark = builderTheme === 'dark'

  const report = useMemo(
    () => (data ? analyzeLighthouseReadiness(data) : null),
    [data]
  )

  const handleOptimize = async () => {
    if (!data || disabled || optimizing) return
    setOptimizing(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 250))
      const result = applyPerformanceOptimizations(jsonText)
      onUpdated(result.json, result.message)
    } finally {
      setOptimizing(false)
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
          <BoltIcon className="h-4 w-4 text-amber-400" />
          Performance
          {report && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                report.readyCount === 4
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {report.readyCount}/4
            </span>
          )}
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-4 pb-4"
        >
          <p className="mb-3 text-xs text-slate-500">
            Target: 100 Performance · 100 Accessibility · 100 Best Practices · 100 SEO
          </p>

          <motion.button
            whileHover={{ scale: disabled || optimizing ? 1 : 1.02 }}
            whileTap={{ scale: disabled || optimizing ? 1 : 0.98 }}
            type="button"
            onClick={() => void handleOptimize()}
            disabled={disabled || optimizing || !data}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            <BoltIcon className="h-4 w-4" />
            {optimizing ? 'Optimizing…' : 'Optimize for Lighthouse'}
          </motion.button>

          {report && (
            <div className="space-y-2">
              {report.targets.map((target) => (
                <div
                  key={target.id}
                  className={`rounded-xl border px-3 py-2.5 ${
                    isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      {target.label} → {target.target}
                    </span>
                    {target.status === 'ready' ? (
                      <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <ExclamationTriangleIcon className="h-4 w-4 text-amber-400" />
                    )}
                  </div>
                  <ul className="space-y-0.5 text-[10px] leading-relaxed text-slate-500">
                    {target.notes.map((note) => (
                      <li key={note}>• {note}</li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="text-[10px] text-slate-500">{report.summary}</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}
