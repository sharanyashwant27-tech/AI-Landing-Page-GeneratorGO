import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import JsonEditor from '../editor/JsonEditor'
import ImageUploadPanel from '../editor/ImageUploadPanel'
import AIHelperPanel from '../editor/AIHelperPanel'
import ExportPanel from '../editor/ExportPanel'
import SEOPanel from '../editor/SEOPanel'
import PerformancePanel from '../editor/PerformancePanel'
import AccessibilityPanel from '../editor/AccessibilityPanel'
import SectionOrderPanel from '../editor/SectionOrderPanel'
import SectionManagerPanel from '../editor/SectionManagerPanel'
import DesignPanel from '../editor/DesignPanel'
import DeviceSelector, {
  DEVICE_WIDTHS,
  type PreviewDevice,
} from '../editor/DeviceSelector'
import Toolbar from '../editor/Toolbar'
import LandingPreview from '../preview/LandingPreview'
import LiveRegion from '../components/a11y/LiveRegion'
import { getDefaultConfigJSON } from '../data/defaultConfig'
import {
  listConfigs,
  saveConfig,
  updateConfig,
  getConfig,
  deleteConfig,
  validateConfig,
  formatValidationErrors,
} from '../services/api'
import { downloadFile, slugify } from '../services/export/utils'
import type { SavedConfig, SectionInstance } from '../types/landing'
import { EyeIcon, CodeBracketIcon } from '@heroicons/react/24/outline'
import { useBuilderTheme } from '../hooks/useBuilderTheme'
import { useAccessibility } from '../hooks/useAccessibility'
import { useAutosave } from '../hooks/useAutosave'
import { useEditorHistory } from '../hooks/useEditorHistory'
import { applyPresetToJson, getCurrentPreset } from '../utils/applyPreset'
import { applyTemplate, getCurrentTemplate } from '../utils/applyTemplate'
import { getPreset, type ThemePreset } from '../themes/themePresets'
import { getTemplate, type TemplateId } from '../data/templates'
import {
  applySectionOrderToJson,
  normalizeSectionOrder,
} from '../utils/sectionOrder'
import type { ReorderableSection } from '../types/landing'
import {
  applyUploadedImageToJson,
  type ImageTarget,
} from '../utils/imageConfig'
import {
  applySectionInstancesToJson,
  materializeSectionInstances,
} from '../utils/sectionInstances'

function isEditableTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null
  const tag = element?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || Boolean(element?.isContentEditable)
}

export default function BuilderPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { theme: builderTheme, toggle: toggleBuilderTheme } = useBuilderTheme()
  const { prefs: a11yPrefs, toggle: toggleA11yPref } = useAccessibility()
  const history = useEditorHistory(getDefaultConfigJSON())
  const jsonText = history.value
  const [configName, setConfigName] = useState('My Landing Page')
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [savedConfigs, setSavedConfigs] = useState<SavedConfig[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor')
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop')
  const sectionSearchRef = useRef<HTMLInputElement>(null)
  const fileImportRef = useRef<HTMLInputElement>(null)
  const previewScrollRef = useRef<HTMLDivElement>(null)

  const currentPreset = useMemo(() => getCurrentPreset(jsonText), [jsonText])
  const currentTemplate = useMemo(() => getCurrentTemplate(jsonText), [jsonText])
  const validation = useMemo(() => validateConfig(jsonText), [jsonText])
  const parsedData = validation.data
  const isValid = validation.valid
  const isDark = builderTheme === 'dark'
  const sectionOrder = useMemo(
    () => normalizeSectionOrder(parsedData?.sectionOrder),
    [parsedData?.sectionOrder]
  )
  const sectionInstances = useMemo(
    () => (parsedData ? materializeSectionInstances(parsedData) : []),
    [parsedData]
  )

  const { status: autosaveStatus } = useAutosave({
    projectId: currentId,
    name: configName,
    config: jsonText,
    enabled: isValid && Boolean(currentId),
  })

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setAnnouncement(message)
    setTimeout(() => setToast(null), 3000)
  }, [])

  const commitJson = useCallback(
    (next: string, message?: string) => {
      history.replaceValue(next)
      if (message) showToast(message, 'success')
    },
    [history, showToast]
  )

  const handleCopyJson = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(jsonText)
      showToast('JSON copied to clipboard', 'success')
    } catch {
      showToast('Failed to copy JSON', 'error')
    }
  }, [jsonText, showToast])

  const handleDownloadJson = useCallback(() => {
    downloadFile(`${slugify(configName)}.json`, jsonText, 'application/json')
    showToast('JSON downloaded', 'success')
  }, [configName, jsonText, showToast])

  const handleImportFile = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = String(event.target?.result ?? '')
        history.replaceValue(content)
        setCurrentId(null)
        showToast('JSON imported', 'success')
      }
      reader.readAsText(file)
    },
    [history, showToast]
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const editable = isEditableTarget(event.target)
      const meta = event.metaKey || event.ctrlKey

      if (meta && event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault()
        history.undo()
        return
      }
      if (meta && ((event.key.toLowerCase() === 'z' && event.shiftKey) || event.key.toLowerCase() === 'y')) {
        event.preventDefault()
        history.redo()
        return
      }
      if (meta && event.key.toLowerCase() === 's') {
        event.preventDefault()
        void handleSaveRef.current()
        return
      }
      if (meta && event.shiftKey && event.key.toLowerCase() === 'c') {
        event.preventDefault()
        void handleCopyJson()
        return
      }
      if (meta && event.shiftKey && event.key.toLowerCase() === 'd') {
        event.preventDefault()
        handleDownloadJson()
        return
      }
      if (meta && event.key.toLowerCase() === 'o') {
        event.preventDefault()
        fileImportRef.current?.click()
        return
      }

      if (editable) return

      if (event.key === '?' || (event.shiftKey && event.key === '/')) {
        event.preventDefault()
        toggleA11yPref('keyboardHelp')
        setAnnouncement(
          a11yPrefs.keyboardHelp ? 'Keyboard shortcuts hidden' : 'Keyboard shortcuts shown'
        )
        return
      }
      if (event.key === '/') {
        event.preventDefault()
        sectionSearchRef.current?.focus()
        return
      }
      if (event.key === '1') setPreviewDevice('desktop')
      if (event.key === '2') setPreviewDevice('tablet')
      if (event.key === '3') setPreviewDevice('mobile')
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [
    a11yPrefs.keyboardHelp,
    handleCopyJson,
    handleDownloadJson,
    history,
    toggleA11yPref,
  ])

  const handlePresetChange = useCallback(
    (preset: ThemePreset) => {
      commitJson(applyPresetToJson(jsonText, preset), `Applied ${getPreset(preset).label} theme`)
    },
    [commitJson, jsonText]
  )

  const handleTemplateChange = useCallback(
    (id: TemplateId) => {
      const template = getTemplate(id)
      history.reset(applyTemplate(id))
      setConfigName(template.label)
      setCurrentId(null)
      showToast(`Loaded ${template.label} template`, 'success')
    },
    [history, showToast]
  )

  const handleSectionOrderChange = useCallback(
    (order: ReorderableSection[]) => {
      history.replaceValue(applySectionOrderToJson(jsonText, order))
    },
    [history, jsonText]
  )

  const handleSectionInstancesChange = useCallback(
    (instances: SectionInstance[]) => {
      history.replaceValue(applySectionInstancesToJson(jsonText, instances))
    },
    [history, jsonText]
  )

  const handleFocusSection = useCallback((id: string) => {
    setMobileTab('preview')
    requestAnimationFrame(() => {
      const target = previewScrollRef.current?.querySelector(`#section-${id}`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const handleImageUploaded = useCallback(
    (target: ImageTarget, url: string, alt: string) => {
      history.replaceValue(applyUploadedImageToJson(jsonText, target, url, alt))
      showToast(
        target === 'hero' ? 'Hero image uploaded' : 'Image added to gallery',
        'success'
      )
    },
    [history, jsonText, showToast]
  )

  const handleAIGenerated = useCallback(
    (json: string, brand: string, summary: string) => {
      history.reset(json)
      setConfigName(brand)
      setCurrentId(null)
      setMobileTab('preview')
      showToast(summary, 'success')
    },
    [history, showToast]
  )

  const errorMessage = useMemo(() => {
    if (isValid) return undefined
    return formatValidationErrors(validation.errors)
  }, [isValid, validation.errors])

  const validationErrors = useMemo(() => validation.errors, [validation.errors])

  const refreshConfigs = useCallback(async () => {
    try {
      const configs = await listConfigs()
      setSavedConfigs(configs)
    } catch {
      // Backend may not be running during dev
    }
  }, [])

  useEffect(() => {
    refreshConfigs()
  }, [refreshConfigs])

  useEffect(() => {
    const id = searchParams.get('id')
    if (!id || currentId === id) return
    void (async () => {
      try {
        const cfg = await getConfig(id)
        history.reset(cfg.config)
        setConfigName(cfg.name)
        setCurrentId(cfg.id)
        showToast(`Loaded "${cfg.name}"`, 'success')
      } catch (e) {
        showToast((e as Error).message, 'error')
      }
    })()
  }, [searchParams, currentId, showToast, history])

  const handleSave = useCallback(async () => {
    if (!isValid || !configName.trim()) return
    setIsSaving(true)
    try {
      if (currentId) {
        await updateConfig(currentId, configName, jsonText)
        showToast('Configuration updated!', 'success')
      } else {
        const saved = await saveConfig(configName, jsonText)
        setCurrentId(saved.id)
        setSearchParams({ id: saved.id })
        showToast('Configuration saved!', 'success')
      }
      await refreshConfigs()
    } catch (e) {
      showToast((e as Error).message, 'error')
    } finally {
      setIsSaving(false)
    }
  }, [
    configName,
    currentId,
    isValid,
    jsonText,
    refreshConfigs,
    setSearchParams,
    showToast,
  ])

  const handleSaveRef = useRef(handleSave)
  useEffect(() => {
    handleSaveRef.current = handleSave
  }, [handleSave])

  const handleLoad = async (id: string) => {
    try {
      const cfg = await getConfig(id)
      history.reset(cfg.config)
      setConfigName(cfg.name)
      setCurrentId(cfg.id)
      setSearchParams({ id: cfg.id })
      showToast(`Loaded "${cfg.name}"`, 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteConfig(id)
      if (currentId === id) setCurrentId(null)
      await refreshConfigs()
      showToast('Configuration deleted', 'success')
    } catch (e) {
      showToast((e as Error).message, 'error')
    }
  }

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      history.replaceValue(text)
      showToast('Pasted from clipboard', 'success')
    } catch {
      showToast('Failed to read clipboard', 'error')
    }
  }

  const deviceWidth = DEVICE_WIDTHS[previewDevice]

  return (
    <div
      className={`builder-shell flex h-screen flex-col ${isDark ? 'builder-shell-dark' : 'builder-shell-light'}`}
      data-builder-theme={builderTheme}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      {a11yPrefs.screenReaderHints && <LiveRegion message={announcement} />}
      <input
        ref={fileImportRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleImportFile(file)
          e.target.value = ''
        }}
      />
      <Toolbar
        configName={configName}
        onNameChange={setConfigName}
        onSave={() => void handleSave()}
        onLoad={handleLoad}
        onDelete={handleDelete}
        savedConfigs={savedConfigs}
        currentId={currentId}
        isSaving={isSaving}
        isValid={isValid}
        builderTheme={builderTheme}
        onToggleTheme={toggleBuilderTheme}
        currentPreset={currentPreset}
        onPresetChange={handlePresetChange}
        currentTemplate={currentTemplate}
        onTemplateChange={handleTemplateChange}
        autosaveStatus={autosaveStatus}
        autosaveEnabled={Boolean(currentId)}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onUndo={history.undo}
        onRedo={history.redo}
        onToggleShortcuts={() => toggleA11yPref('keyboardHelp')}
      />

      <div
        className={`mx-3 flex border-b md:hidden ${
          isDark ? 'border-white/10' : 'border-slate-200/80'
        }`}
      >
        {(['editor', 'preview'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            aria-pressed={mobileTab === tab}
            aria-label={tab === 'editor' ? 'Show editor' : 'Show preview'}
            className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-medium transition ${
              mobileTab === tab
                ? 'border-b-2 border-indigo-500 text-indigo-400'
                : isDark
                  ? 'text-slate-500'
                  : 'text-slate-500'
            }`}
          >
            {tab === 'editor' ? (
              <CodeBracketIcon className="h-4 w-4" aria-hidden />
            ) : (
              <EyeIcon className="h-4 w-4" aria-hidden />
            )}
            {tab === 'editor' ? 'Editor' : 'Preview'}
          </button>
        ))}
      </div>

      <main id="main-content" tabIndex={-1} className="flex flex-1 gap-3 overflow-hidden p-3 pt-2">
        <motion.div
          layout
          className={`builder-glass w-full overflow-hidden md:block md:w-1/2 ${
            mobileTab === 'editor' ? 'block' : 'hidden'
          }`}
        >
          <div className="flex h-full flex-col overflow-auto">
            <AIHelperPanel
              builderTheme={builderTheme}
              onGenerated={handleAIGenerated}
            />
            <ImageUploadPanel
              builderTheme={builderTheme}
              disabled={!isValid}
              onUploaded={handleImageUploaded}
            />
            <SectionManagerPanel
              instances={sectionInstances}
              onChange={handleSectionInstancesChange}
              onFocusSection={handleFocusSection}
              builderTheme={builderTheme}
              disabled={!isValid}
              searchInputRef={sectionSearchRef}
              navbarVisible={parsedData?.sectionVisibility?.navbar !== false}
              onToggleNavbar={() => {
                if (!isValid) return
                try {
                  const data = JSON.parse(jsonText) as {
                    sectionVisibility?: { navbar?: boolean }
                  }
                  const nextVisible = data.sectionVisibility?.navbar === false
                  data.sectionVisibility = {
                    ...(data.sectionVisibility ?? {}),
                    navbar: nextVisible,
                  }
                  history.replaceValue(JSON.stringify(data, null, 2))
                  showToast(nextVisible ? 'Navbar shown' : 'Navbar hidden', 'success')
                } catch {
                  showToast('Could not update navbar visibility', 'error')
                }
              }}
            />
            <SectionOrderPanel
              order={sectionOrder}
              onChange={handleSectionOrderChange}
              builderTheme={builderTheme}
              disabled={!isValid || Boolean(parsedData?.sectionInstances?.length)}
            />
            <DesignPanel
              builderTheme={builderTheme}
              data={parsedData}
              jsonText={jsonText}
              disabled={!isValid}
              onUpdated={(json, message) => commitJson(json, message)}
            />
            <ExportPanel
              builderTheme={builderTheme}
              data={parsedData}
              jsonText={jsonText}
              projectName={configName}
              disabled={!isValid}
              onExported={(format) =>
                showToast(`Exported as ${format.toUpperCase()}`, 'success')
              }
            />
            <SEOPanel
              builderTheme={builderTheme}
              data={parsedData}
              jsonText={jsonText}
              projectName={configName}
              disabled={!isValid}
              onUpdated={(json, message) => commitJson(json, message)}
            />
            <PerformancePanel
              builderTheme={builderTheme}
              data={parsedData}
              jsonText={jsonText}
              disabled={!isValid}
              onUpdated={(json, message) => commitJson(json, message)}
            />
            <AccessibilityPanel
              builderTheme={builderTheme}
              prefs={a11yPrefs}
              onTogglePref={toggleA11yPref}
              data={parsedData}
              jsonText={jsonText}
              disabled={!isValid}
              announcement={announcement}
              onUpdated={(json, message) => commitJson(json, message)}
            />
            <div className="min-h-[320px] flex-1">
              <JsonEditor
                value={jsonText}
                onChange={(value) => history.setValue(value, { coalesce: true })}
                onUpload={(content) => {
                  history.replaceValue(content)
                  setCurrentId(null)
                  showToast('JSON imported', 'success')
                }}
                onPaste={() => void handlePaste()}
                onCopy={() => showToast('JSON copied to clipboard', 'success')}
                onReset={() => {
                  history.reset(getDefaultConfigJSON())
                  setCurrentId(null)
                }}
                projectName={configName}
                isValid={isValid}
                errorMessage={errorMessage}
                validationErrors={validationErrors}
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          layout
          className={`builder-glass w-full overflow-hidden md:block md:w-1/2 ${
            mobileTab === 'preview' ? 'block' : 'hidden'
          }`}
        >
          <div
            className={`flex h-11 items-center justify-between gap-3 border-b px-4 ${
              isDark ? 'border-white/5' : 'border-slate-200/80'
            }`}
          >
            <div className="flex items-center">
              <EyeIcon className={`mr-2 h-4 w-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Live Preview
              </span>
            </div>
            <DeviceSelector
              value={previewDevice}
              onChange={setPreviewDevice}
              builderTheme={builderTheme}
            />
          </div>
          <div
            ref={previewScrollRef}
            className={`h-[calc(100%-2.75rem)] overflow-auto scroll-smooth ${
              previewDevice === 'desktop' ? '' : 'flex justify-center p-4'
            } ${isDark ? 'bg-slate-950/40' : 'bg-slate-100/70'}`}
          >
            {parsedData ? (
              <div
                className={`min-h-full overflow-hidden ${
                  previewDevice === 'desktop'
                    ? 'w-full'
                    : 'rounded-2xl border shadow-2xl'
                }`}
                style={{
                  width: deviceWidth ?? '100%',
                  maxWidth: '100%',
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(148,163,184,0.35)',
                  background: parsedData.theme?.mode === 'light' ? '#f8fafc' : '#0b0f1a',
                }}
                aria-label={`${previewDevice} preview frame`}
              >
                <LandingPreview data={parsedData} embedded />
              </div>
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center">
                <div>
                  <CodeBracketIcon
                    className={`mx-auto h-12 w-12 ${isDark ? 'text-slate-700' : 'text-slate-300'}`}
                  />
                  <p className={`mt-4 text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    Fix JSON errors to see the live preview
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3 text-sm font-medium shadow-2xl backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-emerald-500/90 text-white'
                : 'bg-red-500/90 text-white'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {a11yPrefs.keyboardHelp && (
        <div
          className={`fixed bottom-6 left-6 z-50 max-w-sm rounded-2xl border p-4 text-xs shadow-2xl backdrop-blur-xl ${
            isDark ? 'border-white/10 bg-slate-900/95 text-slate-300' : 'border-slate-200 bg-white/95 text-slate-600'
          }`}
          role="dialog"
          aria-label="Keyboard shortcuts"
        >
          <p className="mb-2 font-semibold">Keyboard shortcuts</p>
          <ul className="space-y-1">
            <li>Ctrl/Cmd+Z — Undo</li>
            <li>Ctrl/Cmd+Shift+Z — Redo</li>
            <li>Ctrl/Cmd+S — Save</li>
            <li>Ctrl/Cmd+Shift+C — Copy JSON</li>
            <li>Ctrl/Cmd+Shift+D — Download JSON</li>
            <li>Ctrl/Cmd+O — Import JSON</li>
            <li>/ — Search sections</li>
            <li>1 / 2 / 3 — Desktop / Tablet / Mobile</li>
            <li>? — Toggle this help</li>
          </ul>
        </div>
      )}
    </div>
  )
}
