import { motion } from 'framer-motion'
import type { LandingPageData } from '../../types/landing'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { usePageTheme } from '../../themes/PageThemeContext'
import ParallaxLayer from './ParallaxLayer'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: LandingPageData
  /** Use h2 when embedded inside the builder so the app chrome keeps the only h1. */
  headingLevel?: 1 | 2
}

export default function Hero({ data, headingLevel = 1 }: Props) {
  const theme = usePageTheme()
  const reduceMotion = usePrefersReducedMotion()
  const HeadingTag = headingLevel === 1 ? motion.h1 : motion.h2
  const enter = reduceMotion ? { opacity: 1, y: 0, x: 0 } : undefined

  return (
    <section className="relative overflow-hidden px-6 py-24 md:py-32" aria-labelledby="hero-heading">
      <div className="relative mx-auto max-w-6xl">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <ScrollReveal animation="slideLeft" className="text-center md:text-left">
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={enter ?? { opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.5 }}
              className="mb-4 text-sm font-semibold uppercase tracking-widest"
              style={{ color: theme.accentColor }}
            >
              {data.site.description}
            </motion.p>
            <HeadingTag
              id="hero-heading"
              initial={reduceMotion ? false : { opacity: 0, y: 30 }}
              animate={enter ?? { opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
              className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl lg:text-6xl"
            >
              {data.hero.headline}
            </HeadingTag>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={enter ?? { opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.15 }}
              className="mt-6 text-lg md:text-xl"
              style={{ color: theme.mutedColor }}
            >
              {data.hero.subheadline}
            </motion.p>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={enter ?? { opacity: 1, scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.3 }}
              className="mt-10"
            >
              <motion.a
                href={data.hero.buttonLink}
                whileHover={reduceMotion ? undefined : { scale: 1.05, y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="btn-glow inline-block"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {data.hero.buttonText}
              </motion.a>
            </motion.div>
          </ScrollReveal>

          {data.hero.image && (
            <ScrollReveal animation="slideRight" index={1}>
              <ParallaxLayer strength={36} className="flex justify-center">
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }}
                  animate={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1 }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.2 }}
                  className="glass-card overflow-hidden p-1"
                  style={{
                    background: theme.glassBg,
                    borderColor: theme.glassBorder,
                  }}
                >
                  <img
                    src={data.hero.image}
                    alt={data.hero.headline}
                    width={800}
                    height={640}
                    decoding="async"
                    fetchPriority="high"
                    className="h-64 w-full rounded-xl object-cover md:h-80"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </motion.div>
              </ParallaxLayer>
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  )
}
