import type { LandingPageData, SectionInstance } from '../../types/landing'
import { resolvePageTheme } from '../../themes/theme'
import { normalizeSectionOrder } from '../../utils/sectionOrder'
import {
  applyInstanceToData,
  materializeSectionInstances,
} from '../../utils/sectionInstances'
import { validateAndScopeCustomCss } from '../../utils/customCss'
import { escapeHtml } from './utils'
import { renderSeoHeadTags } from '../seo/renderSeo'
import { generateAccessibilityCss, resolveAccessibility } from '../accessibility'

function baseStyles(theme: ReturnType<typeof resolvePageTheme>): string {
  return `
* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: ${theme.fontFamily};
  background: ${theme.backgroundColor};
  color: ${theme.textColor};
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-decoration: none; }
.container { max-width: 72rem; margin: 0 auto; padding: 0 1.5rem; }
.section { padding: 5rem 1.5rem; }
.section-title {
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 3rem;
}
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid ${theme.glassBorder};
  background: ${theme.glassBg};
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 50;
}
.nav-logo { font-size: 1.25rem; font-weight: 700; color: ${theme.primaryColor}; }
.nav-links { display: flex; gap: 2rem; align-items: center; }
.nav-link { font-size: 0.875rem; color: ${theme.mutedColor}; }
.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 0.875rem;
  color: #fff;
  background: ${theme.primaryColor};
  box-shadow: 0 8px 24px ${theme.shadowColor};
}
.card {
  background: ${theme.cardBg};
  border: 1px solid ${theme.glassBorder};
  border-radius: 1rem;
  padding: 2rem;
}
.grid-2 { display: grid; gap: 3rem; }
.grid-3 { display: grid; gap: 1.5rem; }
.grid-4 { display: grid; gap: 1.25rem; }
@media (min-width: 768px) {
  .grid-2 { grid-template-columns: repeat(2, 1fr); }
  .grid-3 { grid-template-columns: repeat(3, 1fr); }
  .grid-4 { grid-template-columns: repeat(4, 1fr); }
  .nav-links { display: flex; }
}
.hero-eyebrow {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${theme.accentColor};
  margin-bottom: 1rem;
}
.hero-title {
  font-size: clamp(2.25rem, 5vw, 3.75rem);
  font-weight: 800;
  line-height: 1.1;
}
.hero-sub {
  margin-top: 1.5rem;
  font-size: 1.125rem;
  color: ${theme.mutedColor};
}
.muted { color: ${theme.mutedColor}; }
.text-center { text-align: center; }
.footer {
  border-top: 1px solid ${theme.glassBorder};
  background: ${theme.glassBg};
  padding: 3rem 1.5rem;
}
.footer-inner {
  max-width: 72rem;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
  justify-content: space-between;
}
.pricing-popular {
  border: 2px solid ${theme.primaryColor};
  box-shadow: 0 20px 50px ${theme.shadowColor};
}
.faq-item {
  border: 1px solid ${theme.glassBorder};
  border-radius: 1rem;
  margin-bottom: 0.75rem;
  overflow: hidden;
  background: ${theme.cardBg};
}
.faq-q {
  width: 100%;
  text-align: left;
  padding: 1.25rem 1.5rem;
  font-weight: 500;
  background: transparent;
  border: none;
  color: inherit;
  cursor: pointer;
}
.faq-a {
  padding: 0 1.5rem 1.25rem;
  font-size: 0.875rem;
  color: ${theme.mutedColor};
}
.gallery-img {
  width: 100%;
  height: 12rem;
  object-fit: cover;
  border-radius: 1rem;
  border: 1px solid ${theme.glassBorder};
}
.cta-box {
  max-width: 56rem;
  margin: 0 auto;
  padding: 3rem 2rem;
  text-align: center;
  border-radius: 1.5rem;
  border: 1px solid ${theme.glassBorder};
  background: linear-gradient(135deg, ${theme.gradientFrom}25, ${theme.gradientTo}25);
  box-shadow: 0 20px 60px ${theme.shadowColor};
}
`.trim()
}

function renderNavbar(data: LandingPageData): string {
  const links = data.navbar.links
    .map(
      (link) =>
        `<a class="nav-link" href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`
    )
    .join('')
  const cta = data.navbar.ctaText
    ? `<a class="btn" href="${escapeHtml(data.navbar.ctaLink || '#')}">${escapeHtml(data.navbar.ctaText)}</a>`
    : ''

  return `
<nav class="nav">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;width:100%;">
    <span class="nav-logo">${escapeHtml(data.navbar.logo)}</span>
    <div class="nav-links">${links}${cta}</div>
  </div>
</nav>`.trim()
}

function renderHero(data: LandingPageData, theme: ReturnType<typeof resolvePageTheme>): string {
  const image = data.hero.image
    ? `<div><img src="${escapeHtml(data.hero.image)}" alt="${escapeHtml(data.hero.headline)}" width="800" height="640" decoding="async" fetchpriority="high" style="width:100%;max-height:20rem;object-fit:cover;border-radius:1rem;border:1px solid ${theme.glassBorder};" /></div>`
    : ''

  return `
<section class="section" aria-labelledby="hero-heading">
  <div class="container grid-2" style="align-items:center;">
    <div>
      <p class="hero-eyebrow">${escapeHtml(data.site.description)}</p>
      <h1 id="hero-heading" class="hero-title">${escapeHtml(data.hero.headline)}</h1>
      <p class="hero-sub">${escapeHtml(data.hero.subheadline)}</p>
      <div style="margin-top:2.5rem;">
        <a class="btn" href="${escapeHtml(data.hero.buttonLink)}">${escapeHtml(data.hero.buttonText)}</a>
      </div>
    </div>
    ${image}
  </div>
</section>`.trim()
}

function renderFeatures(data: LandingPageData): string {
  if (data.features.length === 0) return ''

  const cards = data.features
    .map(
      (feature) => `
    <div class="card">
      <div style="font-size:1.5rem;margin-bottom:1rem;">${escapeHtml(feature.icon)}</div>
      <h3 style="font-size:1.125rem;font-weight:600;">${escapeHtml(feature.title)}</h3>
      <p class="muted" style="margin-top:0.5rem;font-size:0.875rem;">${escapeHtml(feature.description)}</p>
    </div>`
    )
    .join('')

  return `
<section id="features" class="section">
  <div class="container">
    <h2 class="section-title">Features</h2>
    <div class="grid-3">${cards}</div>
  </div>
</section>`.trim()
}

function renderStatistics(
  stats: NonNullable<LandingPageData['statistics']>,
  theme: ReturnType<typeof resolvePageTheme>
): string {
  const items = stats.items
    .map(
      (stat) => `
    <div class="card text-center">
      <p style="font-size:2.5rem;font-weight:800;color:${theme.primaryColor};">${escapeHtml(stat.value)}</p>
      <p class="muted" style="margin-top:0.5rem;font-size:0.875rem;">${escapeHtml(stat.label)}</p>
    </div>`
    )
    .join('')

  return `
<section id="statistics" class="section">
  <div class="container">
    ${stats.title ? `<h2 class="section-title">${escapeHtml(stats.title)}</h2>` : ''}
    <div class="grid-4">${items}</div>
  </div>
</section>`.trim()
}

function renderGallery(gallery: NonNullable<LandingPageData['gallery']>): string {
  const images = gallery.images
    .map(
      (image) =>
        `<img class="gallery-img" src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt || 'Gallery image')}" width="400" height="300" loading="lazy" decoding="async" />`
    )
    .join('')

  return `
<section id="gallery" class="section">
  <div class="container">
    <div class="text-center" style="margin-bottom:3rem;">
      ${gallery.title ? `<h2 class="section-title" style="margin-bottom:1rem;">${escapeHtml(gallery.title)}</h2>` : ''}
      ${gallery.subtitle ? `<p class="muted" style="font-size:1.125rem;">${escapeHtml(gallery.subtitle)}</p>` : ''}
    </div>
    <div class="grid-4">${images}</div>
  </div>
</section>`.trim()
}

function renderVideo(video: NonNullable<LandingPageData['video']>): string {
  return `
<section id="video" class="section">
  <div class="container text-center">
    ${video.title ? `<h2 class="section-title">${escapeHtml(video.title)}</h2>` : ''}
    ${video.subtitle ? `<p class="muted" style="margin-bottom:2rem;">${escapeHtml(video.subtitle)}</p>` : ''}
    <div style="aspect-ratio:16/9;border-radius:1rem;overflow:hidden;">
      <iframe src="${escapeHtml(video.url)}" title="${escapeHtml(video.title || 'Embedded video')}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" style="width:100%;height:100%;border:0;" allowfullscreen></iframe>
    </div>
  </div>
</section>`.trim()
}

function renderPricing(plans: NonNullable<LandingPageData['pricing']>): string {
  const cards = plans
    .map((plan) => {
      const features = plan.features
        .map((feature) => `<li class="muted" style="font-size:0.875rem;margin-bottom:0.5rem;">✓ ${escapeHtml(feature)}</li>`)
        .join('')
      return `
    <div class="card ${plan.highlighted ? 'pricing-popular' : ''}">
      <h3 style="font-size:1.125rem;font-weight:600;">${escapeHtml(plan.plan)}</h3>
      <p style="font-size:2.25rem;font-weight:700;margin-top:1rem;">${escapeHtml(plan.price)}</p>
      <ul style="list-style:none;margin-top:2rem;">${features}</ul>
      <button type="button" class="btn" style="width:100%;margin-top:2rem;border:none;cursor:pointer;">Choose ${escapeHtml(plan.plan)}</button>
    </div>`
    })
    .join('')

  return `
<section id="pricing" class="section">
  <div class="container">
    <h2 class="section-title">Pricing</h2>
    <div class="grid-3">${cards}</div>
  </div>
</section>`.trim()
}

function renderFaq(faq: NonNullable<LandingPageData['faq']>): string {
  const items = faq.items
    .map(
      (item) => `
    <details class="faq-item">
      <summary class="faq-q">${escapeHtml(item.question)}</summary>
      <p class="faq-a">${escapeHtml(item.answer)}</p>
    </details>`
    )
    .join('')

  return `
<section id="faq" class="section">
  <div class="container" style="max-width:48rem;">
    <h2 class="section-title">${escapeHtml(faq.title || 'FAQ')}</h2>
    ${items}
  </div>
</section>`.trim()
}

function renderTestimonials(items: NonNullable<LandingPageData['testimonials']>): string {
  const cards = items
    .map(
      (item) => `
    <div class="card">
      <p class="muted" style="font-size:0.875rem;">&ldquo;${escapeHtml(item.message)}&rdquo;</p>
      <div style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid rgba(148,163,184,0.2);">
        <p style="font-weight:600;">${escapeHtml(item.name)}</p>
        <p class="muted" style="font-size:0.875rem;">${escapeHtml(item.company)}</p>
      </div>
    </div>`
    )
    .join('')

  return `
<section id="testimonials" class="section">
  <div class="container">
    <h2 class="section-title">Testimonials</h2>
    <div class="grid-3">${cards}</div>
  </div>
</section>`.trim()
}

function renderCta(cta: NonNullable<LandingPageData['cta']>): string {
  return `
<section id="cta" class="section">
  <div class="cta-box">
    <h2 style="font-size:2rem;font-weight:700;">${escapeHtml(cta.headline)}</h2>
    <p class="muted" style="margin-top:1rem;font-size:1.125rem;">${escapeHtml(cta.subheadline)}</p>
    <a class="btn" href="${escapeHtml(cta.buttonLink)}" style="margin-top:2rem;">${escapeHtml(cta.buttonText)}</a>
  </div>
</section>`.trim()
}

function renderFooter(footer: LandingPageData['footer']): string {
  const links = footer.links
    ?.map(
      (link) =>
        `<a class="muted" href="${escapeHtml(link.href)}" style="font-size:0.875rem;">${escapeHtml(link.label)}</a>`
    )
    .join('') ?? ''

  return `
<footer class="footer">
  <div class="footer-inner">
    <p class="muted" style="font-size:0.875rem;">${escapeHtml(footer.copyright)}</p>
    <div style="display:flex;gap:1.5rem;">${links}</div>
  </div>
</footer>`.trim()
}

function renderSection(
  section: ReturnType<typeof normalizeSectionOrder>[number],
  data: LandingPageData,
  theme: ReturnType<typeof resolvePageTheme>
): string {
  switch (section) {
    case 'hero':
      return renderHero(data, theme)
    case 'features':
      return [renderFeatures(data), data.statistics ? renderStatistics(data.statistics, theme) : '']
        .filter(Boolean)
        .join('\n')
    case 'gallery':
      return [
        data.gallery ? renderGallery(data.gallery) : '',
        data.video ? renderVideo(data.video) : '',
      ]
        .filter(Boolean)
        .join('\n')
    case 'pricing':
      return data.pricing ? renderPricing(data.pricing) : ''
    case 'faq':
      return data.faq ? renderFaq(data.faq) : ''
    case 'testimonials':
      return [
        data.testimonials ? renderTestimonials(data.testimonials) : '',
        data.cta ? renderCta(data.cta) : '',
      ]
        .filter(Boolean)
        .join('\n')
    case 'footer':
      return renderFooter(data.footer)
  }
}

function renderInstanceHtml(
  data: LandingPageData,
  instance: SectionInstance,
  theme: ReturnType<typeof resolvePageTheme>
): string {
  const view = applyInstanceToData(data, instance)
  switch (instance.type) {
    case 'hero':
      return renderHero(view, theme)
    case 'features':
      return renderFeatures(view)
    case 'statistics':
      return view.statistics ? renderStatistics(view.statistics, theme) : ''
    case 'gallery':
      return view.gallery ? renderGallery(view.gallery) : ''
    case 'video':
      return view.video ? renderVideo(view.video) : ''
    case 'pricing':
      return view.pricing ? renderPricing(view.pricing) : ''
    case 'faq':
      return view.faq ? renderFaq(view.faq) : ''
    case 'testimonials':
      return view.testimonials ? renderTestimonials(view.testimonials) : ''
    case 'cta':
      return view.cta ? renderCta(view.cta) : ''
    case 'footer':
      return renderFooter(view.footer)
  }
}

export function generateHTML(data: LandingPageData): string {
  const theme = resolvePageTheme(data.theme)
  const a11y = resolveAccessibility(data.accessibility)
  const useInstances = Boolean(data.sectionInstances && data.sectionInstances.length > 0)
  const instances = useInstances ? materializeSectionInstances(data) : []
  const sectionOrder = normalizeSectionOrder(data.sectionOrder)
  const mainSections = useInstances
    ? instances
        .filter((instance) => instance.visible && instance.type !== 'footer')
        .map(
          (instance) =>
            `<div id="section-${escapeHtml(instance.id)}" data-section-type="${escapeHtml(instance.type)}">${renderInstanceHtml(data, instance, theme)}</div>`
        )
        .join('\n')
    : sectionOrder
        .filter((section) => section !== 'footer')
        .map((section) => renderSection(section, data, theme))
        .join('\n')
  const footer = useInstances
    ? instances
        .filter((instance) => instance.visible && instance.type === 'footer')
        .map((instance) => renderInstanceHtml(data, instance, theme))
        .join('\n')
    : sectionOrder.includes('footer')
      ? renderFooter(data.footer)
      : ''
  const showNavbar = data.sectionVisibility?.navbar !== false
  const skipLink = a11y.skipLink && a11y.screenReaders
    ? '  <a class="skip-link sr-only" href="#main-content">Skip to content</a>'
    : ''
  const cssResult = validateAndScopeCustomCss(data.customCss ?? '')
  const fontLink = theme.fontUrl
    ? `  <link rel="stylesheet" href="${escapeHtml(theme.fontUrl)}" />`
    : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="${a11y.highContrast ? 'dark' : theme.mode}" />
${renderSeoHeadTags(data)}
${fontLink}
  <style>${baseStyles(theme)}
${generateAccessibilityCss(a11y)}
img, video, iframe { max-width: 100%; height: auto; }
${cssResult.valid ? cssResult.scopedCss : ''}
</style>
</head>
<body data-landing-page-root data-a11y-high-contrast="${a11y.highContrast}" data-a11y-focus="${a11y.focusIndicators ? 'enhanced' : 'default'}">
${skipLink}
${showNavbar ? `  <header>\n${renderNavbar(data)}\n  </header>` : ''}
  <main id="main-content" tabindex="-1" aria-label="${escapeHtml(data.site.title)}">
${mainSections}
  </main>
${footer}
</body>
</html>`
}
