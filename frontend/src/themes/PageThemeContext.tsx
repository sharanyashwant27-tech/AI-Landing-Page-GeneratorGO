import { createContext, useContext, type ReactNode } from 'react'
import type { PageThemeConfig } from './theme'
import { resolvePageTheme, type PageTheme } from './theme'

const PageThemeContext = createContext<PageTheme | null>(null)

export function PageThemeProvider({
  config,
  children,
}: {
  config?: PageThemeConfig
  children: ReactNode
}) {
  const theme = resolvePageTheme(config)
  return <PageThemeContext.Provider value={theme}>{children}</PageThemeContext.Provider>
}

export function usePageTheme(): PageTheme {
  const ctx = useContext(PageThemeContext)
  if (!ctx) return resolvePageTheme()
  return ctx
}
