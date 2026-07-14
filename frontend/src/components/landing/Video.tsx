import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import ParallaxLayer from './ParallaxLayer'
import ScrollReveal from './ScrollReveal'

interface Props {
  data: NonNullable<LandingPageData['video']>
}

export default function Video({ data }: Props) {
  const theme = usePageTheme()

  return (
    <section id="video" className="px-6 py-20">
      <div className="mx-auto max-w-4xl">
        <ScrollReveal animation="fade" className="mb-12 text-center">
          {data.title && <h2 className="section-title">{data.title}</h2>}
          {data.subtitle && (
            <p className="mt-4 text-lg" style={{ color: theme.mutedColor }}>
              {data.subtitle}
            </p>
          )}
        </ScrollReveal>
        <ScrollReveal animation="scale">
          <ParallaxLayer strength={24}>
            <div
              className="overflow-hidden rounded-3xl border p-1"
              style={{
                borderColor: theme.glassBorder,
                boxShadow: `0 20px 60px ${theme.shadowColor}`,
                background: theme.glassBg,
              }}
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
                <iframe
                  src={data.url}
                  title={data.title || 'Embedded video'}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </ParallaxLayer>
        </ScrollReveal>
      </div>
    </section>
  )
}
