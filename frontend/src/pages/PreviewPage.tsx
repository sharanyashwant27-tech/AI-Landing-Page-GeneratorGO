import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import LandingPreview from '../preview/LandingPreview'
import { getConfig, parseConfig } from '../services/api'
import type { LandingPageData } from '../types/landing'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>()
  const [data, setData] = useState<LandingPageData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    getConfig(id)
      .then((cfg) => {
        const parsed = parseConfig(cfg.config)
        if (parsed) setData(parsed)
        else setError('Invalid configuration data')
      })
      .catch(() => setError('Failed to load configuration'))
  }, [id])

  useEffect(() => {
    if (!data) return
    const previous = document.title
    document.title = data.seo?.title || data.site.title
    return () => {
      document.title = previous
    }
  }, [data])

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400">
        <div className="text-center" role="alert">
          <p className="text-lg">{error}</p>
          <Link to="/" className="mt-4 inline-flex items-center gap-2 text-indigo-400 hover:underline">
            <ArrowLeftIcon className="h-4 w-4" aria-hidden />
            Back to Builder
          </Link>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <div role="status" aria-live="polite" className="flex flex-col items-center gap-3">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"
            aria-hidden
          />
          <span className="text-sm text-slate-400">Loading preview…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <Link
        to="/"
        className="fixed left-4 top-4 z-50 flex items-center gap-2 rounded-lg bg-black/50 px-4 py-2 text-sm text-white backdrop-blur transition hover:bg-black/70"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden />
        Back to Builder
      </Link>
      <LandingPreview data={data} />
    </div>
  )
}
