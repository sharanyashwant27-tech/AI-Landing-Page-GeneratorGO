import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDownTrayIcon,
  ChevronDownIcon,
  ArchiveBoxIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { LandingPageData } from '../types/landing'
import {
  EXPORT_FORMATS,
  exportLandingPage,
  type ExportFormat,
} from '../services/export'

interface Props {
  builderTheme: BuilderTheme
  data: LandingPageData | null
  jsonText: string
  projectName: string
  disabled?: boolean
  onExported?: (format: ExportFormat) => void
}

export default function ExportPanel({
  builderTheme,
  data,
  jsonText,
  projectName,
  disabled = false,
  onExported,
}: Props) {
  const [open, setOpen] = useState(false)
  const [exporting, setExporting] = useState<ExportFormat | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isDark = builderTheme === 'dark'

  const handleExport = async (format: ExportFormat) => {
    if (!data || disabled || exporting) return

    setError(null)
    setExporting(format)
    try {
      await exportLandingPage(format, { data, jsonText, projectName })
      onExported?.(format)
    } catch (err) {
      setError((err as Error).message || 'Export failed. Please try again.')
    } finally {
      setExporting(null)
    }
  }

  return (
    <div
      className={`border-b ${
        isDark ? 'border-white/5' : 'border-slate-200/80'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition ${
          isDark ? 'hover:bg-white/5' : 'hover:bg-indigo-50/60'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <ArrowDownTrayIcon className="h-4 w-4 text-emerald-400" />
          Export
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
          <p className={`mb-3 text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Download your landing page in multiple formats.
          </p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {EXPORT_FORMATS.map((format) => {
              const isZip = format.id === 'zip'
              const isLoading = exporting === format.id

              return (
                <motion.button
                  key={format.id}
                  whileHover={{ scale: disabled || exporting ? 1 : 1.02 }}
                  whileTap={{ scale: disabled || exporting ? 1 : 0.98 }}
                  type="button"
                  disabled={disabled || !!exporting}
                  onClick={() => void handleExport(format.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    isZip
                      ? 'col-span-2 border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 sm:col-span-3'
                      : isDark
                        ? 'border-white/10 bg-white/5 hover:bg-white/10'
                        : 'border-slate-200 bg-white hover:bg-indigo-50/80'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    {isZip && <ArchiveBoxIcon className="h-4 w-4 text-emerald-400" />}
                    {isLoading ? 'Exporting…' : format.label}
                  </span>
                  <span className={`mt-0.5 block text-[10px] leading-tight ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                    {format.description}
                  </span>
                </motion.button>
              )
            })}
          </div>
          {error && (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {error}
            </p>
          )}
        </motion.div>
      )}
    </div>
  )
}
