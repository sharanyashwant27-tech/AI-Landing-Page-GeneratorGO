import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowUpTrayIcon,
  ClockIcon,
  DocumentDuplicateIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
  FolderIcon,
} from '@heroicons/react/24/outline'
import { useBuilderTheme } from '../hooks/useBuilderTheme'
import type { ConfigVersion, SavedConfig } from '../types/landing'
import {
  deleteConfig,
  duplicateConfig,
  downloadConfigExport,
  importConfig,
  listConfigs,
  listVersions,
  restoreVersion,
  updateConfig,
} from '../services/api'

function formatDate(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminPage() {
  const navigate = useNavigate()
  const { theme: builderTheme } = useBuilderTheme()
  const isDark = builderTheme === 'dark'
  const fileRef = useRef<HTMLInputElement>(null)

  const [projects, setProjects] = useState<SavedConfig[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [versions, setVersions] = useState<ConfigVersion[]>([])
  const [versionsLoading, setVersionsLoading] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const selected = useMemo(
    () => projects.find((p) => p.id === selectedId) ?? null,
    [projects, selectedId]
  )

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const refresh = useCallback(async (query?: string) => {
    setLoading(true)
    try {
      const data = await listConfigs(query)
      setProjects(data)
    } catch {
      showToast('Failed to load projects', 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    const timer = setTimeout(() => {
      void refresh(search)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, refresh])

  const loadVersions = useCallback(async (id: string) => {
    setVersionsLoading(true)
    try {
      const data = await listVersions(id)
      setVersions(data)
    } catch {
      showToast('Failed to load version history', 'error')
      setVersions([])
    } finally {
      setVersionsLoading(false)
    }
  }, [showToast])

  const handleSelect = (id: string) => {
    setSelectedId(id)
    void loadVersions(id)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project permanently?')) return
    try {
      await deleteConfig(id)
      if (selectedId === id) {
        setSelectedId(null)
        setVersions([])
      }
      await refresh(search)
      showToast('Project deleted', 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  const handleDuplicate = async (id: string) => {
    try {
      const copy = await duplicateConfig(id)
      await refresh(search)
      setSelectedId(copy.id)
      void loadVersions(copy.id)
      showToast(`Duplicated as "${copy.name}"`, 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  const handleRenameStart = (project: SavedConfig) => {
    setRenamingId(project.id)
    setRenameValue(project.name)
  }

  const handleRenameSave = async (id: string) => {
    const project = projects.find((p) => p.id === id)
    if (!project || !renameValue.trim()) return
    try {
      await updateConfig(id, renameValue.trim(), project.config)
      await refresh(search)
      setRenamingId(null)
      showToast('Project renamed', 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  const handleExport = async (project: SavedConfig) => {
    try {
      await downloadConfigExport(project.id, project.name)
      showToast('Project exported', 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  const handleImport = async (file: File) => {
    try {
      const text = await file.text()
      const name = file.name.replace(/\.json$/i, '') || 'Imported Project'
      const imported = await importConfig(name, text)
      await refresh(search)
      setSelectedId(imported.id)
      void loadVersions(imported.id)
      showToast(`Imported "${imported.name}"`, 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleRestore = async (versionId: string) => {
    if (!selectedId) return
    if (!confirm('Restore this version? Current state will be saved to history first.')) return
    try {
      const restored = await restoreVersion(selectedId, versionId)
      await refresh(search)
      void loadVersions(selectedId)
      showToast(`Restored version from ${formatDate(restored.updated_at)}`, 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  return (
    <div
      className={`builder-shell min-h-screen ${isDark ? 'builder-shell-dark' : 'builder-shell-light'}`}
      data-builder-theme={builderTheme}
    >
      <header className="builder-glass mx-3 mt-3 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="builder-btn builder-btn-ghost flex items-center gap-1.5 rounded-xl px-2 py-2"
            aria-label="Back to builder"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Builder</span>
          </Link>
          <div>
            <h1 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500">Saved projects · version history · autosave</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refresh(search)}
            className="builder-btn builder-btn-ghost flex items-center gap-1.5 rounded-xl px-3 py-2"
            aria-label="Refresh projects"
          >
            <ArrowPathIcon className="h-4 w-4" aria-hidden />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25"
          >
            <ArrowUpTrayIcon className="h-4 w-4" aria-hidden />
            Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            aria-label="Import JSON project"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void handleImport(file)
            }}
          />
        </div>
      </header>

      <main className="mx-3 mt-3 grid gap-3 p-0 pb-6 lg:grid-cols-[1fr_22rem]">
        <section className="builder-glass overflow-hidden">
          <div className={`border-b px-4 py-3 ${isDark ? 'border-white/5' : 'border-slate-200/80'}`}>
            <div className="relative">
              <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved projects…"
                aria-label="Search saved projects"
                className="builder-input w-full pl-9"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {loading ? 'Loading…' : `${projects.length} project${projects.length === 1 ? '' : 's'}`}
            </p>
          </div>

          <div className="max-h-[calc(100vh-14rem)] overflow-auto">
            {projects.length === 0 && !loading ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <FolderIcon className="h-12 w-12 text-slate-600" aria-hidden />
                <p className="mt-4 text-sm text-slate-500">No saved projects yet</p>
                <Link to="/" className="mt-3 text-sm text-indigo-400 hover:underline">
                  Create one in the builder
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-white/5">
                {projects.map((project) => {
                  const isSelected = selectedId === project.id
                  const isRenaming = renamingId === project.id
                  return (
                    <li
                      key={project.id}
                      className={`px-4 py-3 transition ${
                        isSelected
                          ? isDark
                            ? 'bg-indigo-500/10'
                            : 'bg-indigo-50'
                          : isDark
                            ? 'hover:bg-white/5'
                            : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleSelect(project.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          {isRenaming ? (
                            <input
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void handleRenameSave(project.id)
                                if (e.key === 'Escape') setRenamingId(null)
                              }}
                              onBlur={() => void handleRenameSave(project.id)}
                              className="builder-input w-full text-sm font-semibold"
                              autoFocus
                              aria-label="Rename project"
                            />
                          ) : (
                            <>
                              <p className={`truncate text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                {project.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                Updated {formatDate(project.updated_at)}
                              </p>
                            </>
                          )}
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            title="Open in builder"
                            onClick={() => navigate(`/?id=${project.id}`)}
                            className="rounded-lg p-1.5 text-xs text-indigo-400 hover:bg-indigo-500/10"
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            title="Rename"
                            aria-label={`Rename ${project.name}`}
                            onClick={() => handleRenameStart(project)}
                            className="rounded-lg p-1.5 hover:bg-white/10"
                          >
                            <PencilSquareIcon className="h-4 w-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            title="Duplicate"
                            aria-label={`Duplicate ${project.name}`}
                            onClick={() => void handleDuplicate(project.id)}
                            className="rounded-lg p-1.5 hover:bg-white/10"
                          >
                            <DocumentDuplicateIcon className="h-4 w-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            title="Export JSON"
                            aria-label={`Export ${project.name}`}
                            onClick={() => void handleExport(project)}
                            className="rounded-lg p-1.5 hover:bg-white/10"
                          >
                            <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            aria-label={`Delete ${project.name}`}
                            onClick={() => void handleDelete(project.id)}
                            className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/10"
                          >
                            <TrashIcon className="h-4 w-4" aria-hidden />
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>

        <aside className="builder-glass flex flex-col overflow-hidden">
          <div className={`border-b px-4 py-3 ${isDark ? 'border-white/5' : 'border-slate-200/80'}`}>
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-amber-400" aria-hidden />
              <h2 className="text-sm font-semibold">Version history</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {selected
                ? `Snapshots for "${selected.name}"`
                : 'Select a project to view versions'}
            </p>
          </div>

          <div className="flex-1 overflow-auto p-3">
            {!selected ? (
              <p className="px-2 py-8 text-center text-xs text-slate-500">
                Autosave and manual saves create version snapshots automatically.
              </p>
            ) : versionsLoading ? (
              <p className="px-2 py-8 text-center text-xs text-slate-500">Loading versions…</p>
            ) : versions.length === 0 ? (
              <p className="px-2 py-8 text-center text-xs text-slate-500">No versions yet</p>
            ) : (
              <ul className="space-y-2">
                {versions.map((version, index) => (
                  <li
                    key={version.id}
                    className={`rounded-xl border px-3 py-2.5 ${
                      isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <p className="text-xs font-medium">
                      {index === 0 ? 'Latest snapshot' : `Version ${versions.length - index}`}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {formatDate(version.created_at)}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleRestore(version.id)}
                      className="mt-2 text-[11px] font-medium text-indigo-400 hover:underline"
                    >
                      Restore this version
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={`border-t px-4 py-3 text-[10px] text-slate-500 ${isDark ? 'border-white/5' : 'border-slate-200/80'}`}>
            <p>Autosave runs every 3s when editing a saved project in the builder.</p>
            <p className="mt-1">Up to 50 versions kept per project.</p>
          </div>
        </aside>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3 text-sm font-medium shadow-2xl ${
              toast.type === 'success' ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
