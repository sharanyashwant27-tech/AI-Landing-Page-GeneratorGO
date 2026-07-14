import { Fragment, useEffect, type CSSProperties, type ReactNode } from 'react'
import type { LandingPageData, SectionInstance } from '../../types/landing'
import { PageThemeProvider, usePageTheme } from '../../themes/PageThemeContext'
import { normalizeSectionOrder } from '../../utils/sectionOrder'
import {
  applyInstanceToData,
  materializeSectionInstances,
} from '../../utils/sectionInstances'
import { validateAndScopeCustomCss } from '../../utils/customCss'
import { resolveAccessibility } from '../../services/accessibility'
import Navbar from './Navbar'
import Hero from './Hero'
import Features from './Features'
import Statistics from './Statistics'
import Gallery from './Gallery'
import Video from './Video'
import Pricing from './Pricing'
import FAQ from './FAQ'
import Testimonials from './Testimonials'
import CTA from './CTA'
import Footer from './Footer'

interface Props {
  data: LandingPageData
  className?: string
  /** When true, demote landing h1 so the builder chrome can own document outline. */
  embedded?: boolean
}

function renderInstance(
  data: LandingPageData,
  instance: SectionInstance,
  embedded: boolean
): ReactNode {
  const view = applyInstanceToData(data, instance)
  switch (instance.type) {
    case 'hero':
      return <Hero data={view} headingLevel={embedded ? 2 : 1} />
    case 'features':
      return <Features data={view} />
    case 'statistics':
      return view.statistics ? <Statistics data={view.statistics} /> : null
    case 'gallery':
      return view.gallery ? <Gallery data={view.gallery} /> : null
    case 'video':
      return view.video ? <Video data={view.video} /> : null
    case 'pricing':
      return view.pricing ? <Pricing plans={view.pricing} /> : null
    case 'faq':
      return view.faq ? <FAQ data={view.faq} /> : null
    case 'testimonials':
      return view.testimonials ? <Testimonials items={view.testimonials} /> : null
    case 'cta':
      return view.cta ? <CTA data={view.cta} /> : null
    case 'footer':
      return <Footer data={view.footer} />
  }
}

function renderLegacySection(
  section: ReturnType<typeof normalizeSectionOrder>[number],
  data: LandingPageData,
  embedded: boolean
): ReactNode {
  switch (section) {
    case 'hero':
      return <Hero data={data} headingLevel={embedded ? 2 : 1} />
    case 'features':
      return (
        <>
          <Features data={data} />
          {data.statistics && <Statistics data={data.statistics} />}
        </>
      )
    case 'gallery':
      return (
        <>
          {data.gallery && <Gallery data={data.gallery} />}
          {data.video && <Video data={data.video} />}
        </>
      )
    case 'pricing':
      return data.pricing ? <Pricing plans={data.pricing} /> : null
    case 'faq':
      return data.faq ? <FAQ data={data.faq} /> : null
    case 'testimonials':
      return (
        <>
          {data.testimonials && <Testimonials items={data.testimonials} />}
          {data.cta && <CTA data={data.cta} />}
        </>
      )
    case 'footer':
      return <Footer data={data.footer} />
  }
}

function PageContent({ data, embedded = false }: { data: LandingPageData; embedded?: boolean }) {
  const theme = usePageTheme()
  const a11y = resolveAccessibility(data.accessibility)
  const useInstances = Boolean(data.sectionInstances && data.sectionInstances.length > 0)
  const instances = useInstances ? materializeSectionInstances(data) : []
  const sectionOrder = normalizeSectionOrder(data.sectionOrder)
  const contentSections = sectionOrder.filter((section) => section !== 'footer')
  const showNavbar = data.sectionVisibility?.navbar !== false
  const cssResult = validateAndScopeCustomCss(data.customCss ?? '')

  useEffect(() => {
    if (!theme.fontUrl) return
    const id = 'landing-page-font'
    let link = document.getElementById(id) as HTMLLinkElement | null
    if (!link) {
      link = document.createElement('link')
      link.id = id
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }
    link.href = theme.fontUrl
  }, [theme.fontUrl])

  return (
    <div
      data-landing-page-root
      data-page-theme={theme.mode}
      data-page-preset={theme.preset}
      data-a11y-high-contrast={a11y.highContrast ? 'true' : 'false'}
      data-a11y-focus={a11y.focusIndicators ? 'enhanced' : 'default'}
      data-a11y-reduce-motion={a11y.reduceMotion ? 'true' : 'false'}
      className="relative min-h-full scroll-smooth"
      style={
        {
          backgroundColor: a11y.highContrast ? '#000000' : theme.backgroundColor,
          color: a11y.highContrast ? '#ffffff' : theme.textColor,
          fontFamily: theme.fontFamily,
          '--gradient-from': theme.gradientFrom,
          '--gradient-to': theme.gradientTo,
          '--shadow-color': theme.shadowColor,
          '--glass-bg': a11y.highContrast ? '#111111' : theme.glassBg,
          '--glass-border': a11y.highContrast ? '#ffffff' : theme.glassBorder,
          '--card-bg': a11y.highContrast ? '#111111' : theme.cardBg,
          '--card-hover': a11y.highContrast ? '#1a1a1a' : theme.cardHover,
          '--primary': a11y.highContrast ? '#ffffff' : theme.primaryColor,
          '--accent': a11y.highContrast ? '#ffff00' : theme.accentColor,
        } as CSSProperties
      }
    >
      {cssResult.valid && cssResult.scopedCss && (
        <style data-landing-custom-css>{cssResult.scopedCss}</style>
      )}
      {!a11y.reduceMotion && <div className="page-animated-bg" aria-hidden />}
      <div className="relative z-10">
        {a11y.skipLink && a11y.screenReaders && (
          <a
            href="#main-content"
            className="skip-link sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Skip to content
          </a>
        )}
        {showNavbar && (
          <header>
            <Navbar data={data} />
          </header>
        )}
        <main id="main-content" tabIndex={-1} aria-label={data.site.title}>
          {useInstances
            ? instances
                .filter((instance) => instance.visible && instance.type !== 'footer')
                .map((instance) => (
                  <div
                    key={instance.id}
                    id={`section-${instance.id}`}
                    data-section-id={instance.id}
                    data-section-type={instance.type}
                  >
                    {renderInstance(data, instance, embedded)}
                  </div>
                ))
            : contentSections.map((section) => (
                <Fragment key={section}>{renderLegacySection(section, data, embedded)}</Fragment>
              ))}
        </main>
        {useInstances
          ? instances
              .filter((instance) => instance.visible && instance.type === 'footer')
              .map((instance) => (
                <div
                  key={instance.id}
                  id={`section-${instance.id}`}
                  data-section-id={instance.id}
                  data-section-type={instance.type}
                >
                  {renderInstance(data, instance, embedded)}
                </div>
              ))
          : sectionOrder.includes('footer') && <Footer data={data.footer} />}
      </div>
    </div>
  )
}

export default function LandingPageRenderer({
  data,
  className = '',
  embedded = false,
}: Props) {
  return (
    <PageThemeProvider config={data.theme}>
      <div className={`min-h-full overflow-auto ${className}`}>
        <PageContent data={data} embedded={embedded} />
      </div>
    </PageThemeProvider>
  )
}
