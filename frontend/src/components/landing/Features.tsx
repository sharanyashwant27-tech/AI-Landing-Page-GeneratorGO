import type { LandingPageData } from '../../types/landing'
import { getIcon } from '../../utils/icons'
import { usePageTheme } from '../../themes/PageThemeContext'
import FloatingCard from './FloatingCard'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: LandingPageData
}

export default function Features({ data }: Props) {
  const theme = usePageTheme()
  if (data.features.length === 0) return null

  return (
    <section id="features" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal animation="fade" className="mb-16 text-center">
          <h2 className="section-title">Features</h2>
        </ScrollReveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.features.map((feature, i) => {
            const Icon = getIcon(feature.icon)
            return (
              <FloatingCard
                key={feature.title}
                index={i}
                reveal="slide"
                className="glass-card p-8"
                style={{
                  background: theme.cardBg,
                  borderColor: theme.glassBorder,
                }}
              >
                <div
                  className="mb-5 inline-flex rounded-2xl p-3.5"
                  style={{ backgroundColor: `${theme.primaryColor}18` }}
                >
                  <Icon className="h-6 w-6" style={{ color: theme.primaryColor }} aria-hidden />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.mutedColor }}>
                  {feature.description}
                </p>
              </FloatingCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}
