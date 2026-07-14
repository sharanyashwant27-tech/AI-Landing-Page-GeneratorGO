import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { LandingPageData } from '../types/landing'
import { applySeoToJson, generateSeoFromPage } from '../services/seoGenerator'
import {
  generateRobotsTxt,
  generateSitemapXml,
  getSeoPreviewLines,
} from '../services/seo/renderSeo'
import { downloadFile } from '../services/export/utils'

interface Props {
  builderTheme: BuilderTheme
  data: LandingPageData | null
  jsonText: string
  projectName: string
  disabled?: boolean
  onUpdated: (json: string, message: string) => void
}

export default function SEOPanel({
  builderTheme,
  data,
  jsonText,
  projectName,
  disabled = false,
  onUpdated,
}: Props) {
  const [open, setOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const isDark = builderTheme === 'dark'

  const previewLines = useMemo(
    () => (data ? getSeoPreviewLines(data) : []),
    [data]
  )

  const handleGenerate = async () => {
    if (!data || disabled || generating) return
    setGenerating(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 300))
      const seo = generateSeoFromPage(data)
      const json = applySeoToJson(jsonText, seo)
      onUpdated(json, 'SEO metadata generated and saved to JSON')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownloadRobots = () => {
    if (!data) return
    const seo = generateSeoFromPage(data)
    const url = data.seo?.canonicalUrl ?? seo.canonicalUrl!
    downloadFile('robots.txt', generateRobotsTxt(url), 'text/plain')
  }

  const handleDownloadSitemap = () => {
    if (!data) return
    const seo = generateSeoFromPage(data)
    const url = data.seo?.canonicalUrl ?? seo.canonicalUrl!
    downloadFile('sitemap.xml', generateSitemapXml(url), 'application/xml')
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
          <MagnifyingGlassIcon className="h-4 w-4 text-sky-400" />
          SEO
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
            Generate title, meta tags, OpenGraph, Twitter Cards, JSON-LD, robots.txt, and sitemap.xml.
          </p>

          <motion.button
            whileHover={{ scale: disabled || generating ? 1 : 1.02 }}
            whileTap={{ scale: disabled || generating ? 1 : 0.98 }}
            onClick={() => void handleGenerate()}
            disabled={disabled || generating || !data}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generating ? (
              <>
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                Generating SEO…
              </>
            ) : (
              <>
                <MagnifyingGlassIcon className="h-4 w-4" />
                Generate SEO
              </>
            )}
          </motion.button>

          {data?.seo && (
            <div
              className={`mb-3 rounded-xl border p-3 text-[11px] leading-relaxed ${
                isDark
                  ? 'border-white/10 bg-white/5 text-slate-400'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {previewLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={disabled || !data}
              onClick={handleDownloadRobots}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isDark
                  ? 'border-white/10 bg-white/5 hover:bg-white/10'
                  : 'border-slate-200 bg-white hover:bg-indigo-50'
              }`}
            >
              <ArrowDownTrayIcon className="h-3.5 w-3.5" />
              robots.txt
            </button>
            <button
              type="button"
              disabled={disabled || !data}
              onClick={handleDownloadSitemap}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isDark
                  ? 'border-white/10 bg-white/5 hover:bg-white/10'
                  : 'border-slate-200 bg-white hover:bg-indigo-50'
              }`}
            >
              <ArrowDownTrayIcon className="h-3.5 w-3.5" />
              sitemap.xml
            </button>
          </div>

          {!data?.seo && (
            <p className={`mt-2 text-[10px] ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
              Click Generate SEO to populate {projectName || 'your page'} metadata in JSON.
            </p>
          )}
        </motion.div>
      )}
    </div>
  )
}
