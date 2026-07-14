import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'

interface Props {
  data: LandingPageData
}

export default function Navbar({ data }: Props) {
  const [open, setOpen] = useState(false)
  const { navbar } = data
  const theme = usePageTheme()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <nav
      className="glass-nav"
      style={{
        background: theme.glassBg,
        borderColor: theme.glassBorder,
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <motion.span
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xl font-bold"
          style={{ color: theme.primaryColor }}
        >
          {navbar.logo}
        </motion.span>

        <div className="hidden items-center gap-8 md:flex">
          {navbar.links.map((link, i) => (
            <motion.a
              key={link.label}
              href={link.href}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="text-sm font-medium transition-all duration-300 hover:opacity-100"
              style={{ color: theme.mutedColor }}
            >
              {link.label}
            </motion.a>
          ))}
          {navbar.ctaText && (
            <motion.a
              href={navbar.ctaLink || '#'}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="btn-glow rounded-xl px-5 py-2 text-sm"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {navbar.ctaText}
            </motion.a>
          )}
        </div>

        <button
          type="button"
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-nav-menu"
        >
          {open ? (
            <XMarkIcon className="h-6 w-6" aria-hidden />
          ) : (
            <Bars3Icon className="h-6 w-6" aria-hidden />
          )}
        </button>
      </div>

      {open && (
        <motion.div
          id="mobile-nav-menu"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="border-t px-6 py-4 md:hidden"
          style={{ borderColor: theme.glassBorder }}
        >
          {navbar.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="block py-2 text-sm font-medium"
              style={{ color: theme.mutedColor }}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          {navbar.ctaText && (
            <a
              href={navbar.ctaLink || '#'}
              className="btn-glow mt-3 block rounded-xl px-4 py-2 text-center text-sm"
              style={{ backgroundColor: theme.primaryColor }}
              onClick={() => setOpen(false)}
            >
              {navbar.ctaText}
            </a>
          )}
        </motion.div>
      )}
    </nav>
  )
}
