import { useCallback, useEffect, useState } from 'react'

export interface AccessibilityPrefs {
  highContrast: boolean
  enhancedFocus: boolean
  reduceMotion: boolean
  screenReaderHints: boolean
  keyboardHelp: boolean
}

const STORAGE_KEY = 'lpg-a11y-prefs'

const DEFAULT_PREFS: AccessibilityPrefs = {
  highContrast: false,
  enhancedFocus: true,
  reduceMotion: false,
  screenReaderHints: true,
  keyboardHelp: false,
}

function readPrefs(): AccessibilityPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFS
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<AccessibilityPrefs>) }
  } catch {
    return DEFAULT_PREFS
  }
}

function applyDomAttrs(prefs: AccessibilityPrefs) {
  const root = document.documentElement
  root.setAttribute('data-a11y-high-contrast', prefs.highContrast ? 'true' : 'false')
  root.setAttribute('data-a11y-focus', prefs.enhancedFocus ? 'enhanced' : 'default')
  root.setAttribute('data-a11y-reduce-motion', prefs.reduceMotion ? 'true' : 'false')
  root.setAttribute('data-a11y-sr-hints', prefs.screenReaderHints ? 'true' : 'false')
}

export function useAccessibility() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() => readPrefs())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
    applyDomAttrs(prefs)
  }, [prefs])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => {
      if (mq.matches) {
        setPrefs((prev) => (prev.reduceMotion ? prev : { ...prev, reduceMotion: true }))
      }
    }
    syncMotion()
    mq.addEventListener('change', syncMotion)
    return () => mq.removeEventListener('change', syncMotion)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-contrast: more)')
    const syncContrast = () => {
      if (mq.matches) {
        setPrefs((prev) => (prev.highContrast ? prev : { ...prev, highContrast: true }))
      }
    }
    syncContrast()
    mq.addEventListener('change', syncContrast)
    return () => mq.removeEventListener('change', syncContrast)
  }, [])

  const update = useCallback(<K extends keyof AccessibilityPrefs>(key: K, value: AccessibilityPrefs[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }))
  }, [])

  const toggle = useCallback((key: keyof AccessibilityPrefs) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  return { prefs, setPrefs, update, toggle }
}
