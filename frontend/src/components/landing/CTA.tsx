import { motion } from 'framer-motion'
import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: NonNullable<LandingPageData['cta']>
}

export default function CTA({ data }: Props) {
  const theme = usePageTheme()
  const reduceMotion = usePrefersReducedMotion()

  return (
    <section id="cta" className="px-6 py-20">
      <ScrollReveal animation="scale">
        <motion.div
          whileHover={reduceMotion ? undefined : { scale: 1.01, y: -4 }}
          className="mx-auto max-w-4xl overflow-hidden rounded-3xl border p-12 text-center md:p-16"
          style={{
            background: `linear-gradient(135deg, ${theme.gradientFrom}25, ${theme.gradientTo}25)`,
            borderColor: theme.glassBorder,
            backdropFilter: 'blur(20px)',
            boxShadow: `0 20px 60px ${theme.shadowColor}`,
          }}
        >
          <h2 className="text-3xl font-bold md:text-4xl">{data.headline}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg" style={{ color: theme.mutedColor }}>
            {data.subheadline}
          </p>
          <motion.a
            href={data.buttonLink}
            whileHover={reduceMotion ? undefined : { scale: 1.05, y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="btn-glow mt-8 inline-block"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {data.buttonText}
          </motion.a>
        </motion.div>
      </ScrollReveal>
    </section>
  )
}
