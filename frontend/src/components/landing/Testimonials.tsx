import type { Testimonial } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import FloatingCard from './FloatingCard'
import ScrollReveal from './ScrollReveal'

interface Props {
  items: Testimonial[]
}

export default function Testimonials({ items }: Props) {
  const theme = usePageTheme()
  if (items.length === 0) return null

  return (
    <section id="testimonials" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal animation="fade" className="section-title mb-16 text-center">
          <h2>Testimonials</h2>
        </ScrollReveal>
        <div className="grid gap-6 md:grid-cols-3">
          {items.map((t, i) => (
            <FloatingCard
              key={`${t.name}-${t.company}`}
              index={i}
              reveal="slide"
              className="glass-card p-8"
              style={{
                background: theme.glassBg,
                borderColor: theme.glassBorder,
              }}
            >
              <p className="text-sm leading-relaxed" style={{ color: theme.mutedColor }}>
                &ldquo;{t.message}&rdquo;
              </p>
              <div className="mt-6 border-t pt-4" style={{ borderColor: theme.glassBorder }}>
                <p className="font-semibold">{t.name}</p>
                <p className="text-sm" style={{ color: theme.mutedColor }}>
                  {t.company}
                </p>
              </div>
            </FloatingCard>
          ))}
        </div>
      </div>
    </section>
  )
}
