import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import AnimatedCounter from './AnimatedCounter'
import FloatingCard from './FloatingCard'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: NonNullable<LandingPageData['statistics']>
}

export default function Statistics({ data }: Props) {
  const theme = usePageTheme()
  if (data.items.length === 0) return null

  return (
    <section id="statistics" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        {data.title && (
          <ScrollReveal animation="fade" className="section-title mb-16 text-center">
            <h2>{data.title}</h2>
          </ScrollReveal>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((stat, i) => (
            <FloatingCard
              key={stat.label}
              index={i}
              reveal="scale"
              className="glass-card p-8 text-center"
              style={{
                background: theme.glassBg,
                borderColor: theme.glassBorder,
              }}
            >
              <AnimatedCounter
                value={stat.value}
                className="block text-4xl font-extrabold md:text-5xl"
                style={{ color: theme.primaryColor }}
              />
              <p className="mt-2 text-sm font-medium" style={{ color: theme.mutedColor }}>
                {stat.label}
              </p>
            </FloatingCard>
          ))}
        </div>
      </div>
    </section>
  )
}
