import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  DocumentArrowDownIcon,
  FolderOpenIcon,
  TrashIcon,
  SunIcon,
  MoonIcon,
  Squares2X2Icon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline'
import { motion } from 'framer-motion'
import type { SavedConfig } from '../types/landing'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { ThemePreset } from '../themes/themePresets'
import type { AutosaveStatus } from '../hooks/useAutosave'
import ThemeSelector from './ThemeSelector'
import TemplateSelector from './TemplateSelector'
import type { TemplateId } from '../data/templates'

interface Props {
  configName: string
  onNameChange: (name: string) => void
  onSave: () => void
  onLoad: (id: string) => void
  onDelete: (id: string) => void
  savedConfigs: SavedConfig[]
  currentId: string | null
  isSaving: boolean
  isValid: boolean
  builderTheme: BuilderTheme
  onToggleTheme: () => void
  currentPreset: ThemePreset
  onPresetChange: (preset: ThemePreset) => void
  currentTemplate: TemplateId | null
  onTemplateChange: (id: TemplateId) => void
  autosaveStatus?: AutosaveStatus
  autosaveEnabled?: boolean
  canUndo?: boolean
  canRedo?: boolean
  onUndo?: () => void
  onRedo?: () => void
  onToggleShortcuts?: () => void
}

export default function Toolbar({
  configName,
  onNameChange,
  onSave,
  onLoad,
  onDelete,
  savedConfigs,
  currentId,
  isSaving,
  isValid,
  builderTheme,
  onToggleTheme,
  currentPreset,
  onPresetChange,
  currentTemplate,
  onTemplateChange,
  autosaveStatus = 'idle',
  autosaveEnabled = false,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onToggleShortcuts,
}: Props) {
  const isDark = builderTheme === 'dark'
  const [loadOpen, setLoadOpen] = useState(false)
  const loadRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!loadOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (loadRef.current && !loadRef.current.contains(event.target as Node)) {
        setLoadOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLoadOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [loadOpen])

  return (
    <header className="builder-glass mx-3 mt-3 flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 3 }}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30"
        >
          <span className="text-sm font-bold text-white">LP</span>
        </motion.div>
        <div>
          <h1 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
            Landing Page Generator
          </h1>
          <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            JSON-driven page builder
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/admin"
          className="builder-btn builder-btn-ghost flex items-center gap-1.5 rounded-xl px-2.5 py-2"
          aria-label="Open admin dashboard"
          title="Admin dashboard"
        >
          <Squares2X2Icon className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Admin</span>
        </Link>

        {autosaveEnabled && (
          <span
            className={`hidden rounded-full px-2.5 py-1 text-[10px] font-medium sm:inline ${
              autosaveStatus === 'saved'
                ? 'bg-emerald-500/20 text-emerald-400'
                : autosaveStatus === 'saving' || autosaveStatus === 'pending'
                  ? 'bg-amber-500/20 text-amber-400'
                  : autosaveStatus === 'error'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-white/10 text-slate-400'
            }`}
            aria-live="polite"
          >
            {autosaveStatus === 'saved'
              ? 'Autosaved'
              : autosaveStatus === 'saving'
                ? 'Autosaving…'
                : autosaveStatus === 'pending'
                  ? 'Unsaved changes'
                  : autosaveStatus === 'error'
                    ? 'Autosave failed'
                    : 'Autosave on'}
          </span>
        )}

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="builder-btn builder-btn-ghost rounded-xl p-2 disabled:cursor-not-allowed disabled:opacity-30"
          title="Undo (Ctrl/Cmd+Z)"
          aria-label="Undo"
        >
          <ArrowUturnLeftIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className="builder-btn builder-btn-ghost rounded-xl p-2 disabled:cursor-not-allowed disabled:opacity-30"
          title="Redo (Ctrl/Cmd+Shift+Z)"
          aria-label="Redo"
        >
          <ArrowUturnRightIcon className="h-4 w-4" />
        </button>

        <TemplateSelector
          currentTemplate={currentTemplate}
          onSelect={onTemplateChange}
          builderTheme={builderTheme}
        />
        <ThemeSelector
          currentPreset={currentPreset}
          onSelect={onPresetChange}
          builderTheme={builderTheme}
        />

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggleTheme}
          className="builder-btn builder-btn-ghost flex items-center gap-1.5 rounded-xl p-2"
          title={isDark ? 'Switch builder to light mode' : 'Switch builder to dark mode'}
          aria-label={isDark ? 'Switch builder to light mode' : 'Switch builder to dark mode'}
        >
          {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
        </motion.button>

        {onToggleShortcuts && (
          <button
            type="button"
            onClick={onToggleShortcuts}
            className="builder-btn builder-btn-ghost rounded-xl p-2"
            title="Keyboard shortcuts (?)"
            aria-label="Show keyboard shortcuts"
          >
            <QuestionMarkCircleIcon className="h-4 w-4" />
          </button>
        )}

        <input
          type="text"
          value={configName}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Configuration name..."
          aria-label="Configuration name"
          className="builder-input hidden w-44 sm:block"
        />

        {savedConfigs.length > 0 && (
          <div ref={loadRef} className="relative">
            <button
              type="button"
              className="builder-btn builder-btn-ghost flex items-center gap-1.5"
              aria-label={`Load saved configuration (${savedConfigs.length} available)`}
              aria-expanded={loadOpen}
              aria-haspopup="menu"
              onClick={() => setLoadOpen((value) => !value)}
            >
              <FolderOpenIcon className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Load ({savedConfigs.length})</span>
            </button>
            {loadOpen && (
              <div
                role="menu"
                className={`absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border py-1 shadow-2xl backdrop-blur-xl ${
                  isDark ? 'border-white/10 bg-slate-900/90' : 'border-slate-200 bg-white/95'
                }`}
              >
                {savedConfigs.map((cfg) => (
                  <div
                    key={cfg.id}
                    className={`flex items-center justify-between px-3 py-2 ${
                      isDark ? 'hover:bg-white/5' : 'hover:bg-indigo-50'
                    }`}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onLoad(cfg.id)
                        setLoadOpen(false)
                      }}
                      className={`flex-1 text-left text-sm ${
                        currentId === cfg.id
                          ? 'text-indigo-400'
                          : isDark
                            ? 'text-slate-300'
                            : 'text-slate-700'
                      }`}
                    >
                      {cfg.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(cfg.id)}
                      aria-label={`Delete ${cfg.name}`}
                      className="ml-2 rounded-lg p-1 transition hover:bg-red-500/20 hover:text-red-400"
                    >
                      <TrashIcon className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onSave}
          disabled={!isValid || isSaving || !configName.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/30 transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          <DocumentArrowDownIcon className="h-4 w-4" />
          {isSaving ? 'Saving...' : currentId ? 'Update' : 'Save'}
        </motion.button>
      </div>
    </header>
  )
}
