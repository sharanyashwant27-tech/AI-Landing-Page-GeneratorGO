import { motion } from 'framer-motion'
import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import ParallaxLayer from './ParallaxLayer'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: NonNullable<LandingPageData['gallery']>
}

export default function Gallery({ data }: Props) {
  const theme = usePageTheme()
  const reduceMotion = usePrefersReducedMotion()
  if (data.images.length === 0) return null

  return (
    <section id="gallery" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal animation="fade" className="mb-16 text-center">
          {data.title && <h2 className="section-title">{data.title}</h2>}
          {data.subtitle && (
            <p className="mt-4 text-lg" style={{ color: theme.mutedColor }}>
              {data.subtitle}
            </p>
          )}
        </ScrollReveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.images.map((image, i) => (
            <ScrollReveal key={image.src} animation="scale" index={i}>
              <ParallaxLayer strength={20 + (i % 3) * 8}>
                <motion.div
                  whileHover={reduceMotion ? undefined : { scale: 1.03, y: -6 }}
                  className="group overflow-hidden rounded-2xl border"
                  style={{ borderColor: theme.glassBorder, boxShadow: `0 8px 32px ${theme.shadowColor}` }}
                >
                  <img
                    src={image.src}
                    alt={image.alt || 'Gallery image'}
                    width={400}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    className="h-48 w-full object-cover transition duration-500 group-hover:scale-110"
                    onError={(e) => {
                      e.currentTarget.src =
                        'data:image/svg+xml,' +
                        encodeURIComponent(
                          '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect fill="#1e293b" width="400" height="300"/><text x="50%" y="50%" fill="#64748b" text-anchor="middle" dy=".3em" font-size="14">Image unavailable</text></svg>'
                        )
                    }}
                  />
                </motion.div>
              </ParallaxLayer>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
