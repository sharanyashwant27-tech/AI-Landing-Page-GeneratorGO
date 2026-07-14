import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: NonNullable<LandingPageData['faq']>
}

export default function FAQ({ data }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const theme = usePageTheme()

  if (data.items.length === 0) return null

  return (
    <section id="faq" className="px-6 py-20">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal animation="fade" className="section-title mb-16 text-center">
          <h2>{data.title || 'FAQ'}</h2>
        </ScrollReveal>
        <div className="space-y-3">
          {data.items.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <ScrollReveal key={item.question} animation="slideLeft" index={i}>
                <div
                  className="overflow-hidden rounded-2xl border"
                  style={{
                    background: theme.cardBg,
                    borderColor: theme.glassBorder,
                    boxShadow: `0 4px 20px ${theme.shadowColor}`,
                  }}
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors duration-300 hover:opacity-90"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    id={`faq-button-${i}`}
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                  >
                    <span className="font-medium">{item.question}</span>
                    <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }} aria-hidden>
                      <ChevronDownIcon className="h-5 w-5 shrink-0 opacity-50" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${i}`}
                        role="region"
                        aria-labelledby={`faq-button-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p
                          className="border-t px-6 py-4 text-sm leading-relaxed"
                          style={{ borderColor: theme.glassBorder, color: theme.mutedColor }}
                        >
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
