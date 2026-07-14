import { useState, useEffect } from 'react'

export type BuilderTheme = 'dark' | 'light'

const STORAGE_KEY = 'lpg-builder-theme'

export function useBuilderTheme() {
  const [theme, setTheme] = useState<BuilderTheme>(() => {
    if (typeof window === 'undefined') return 'dark'
    return (localStorage.getItem(STORAGE_KEY) as BuilderTheme) || 'dark'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme)
    document.documentElement.setAttribute('data-builder-theme', theme)
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return { theme, setTheme, toggle, isDark: theme === 'dark' }
}
