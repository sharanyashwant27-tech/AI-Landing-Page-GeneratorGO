import type { LandingPageData } from '../../types/landing'
import { resolveSeo } from '../seoGenerator'
import { generateRobotsTxt, generateSitemapXml, renderSeoHeadTags } from '../seo/renderSeo'

export interface ExportBundle {
  files: Record<string, string>
}

function seoFiles(data: LandingPageData): Record<string, string> {
  const seo = resolveSeo(data)
  const canonicalUrl = seo.canonicalUrl ?? `https://example.com`
  return {
    'public/robots.txt': generateRobotsTxt(canonicalUrl),
    'public/sitemap.xml': generateSitemapXml(canonicalUrl),
  }
}

function htmlShell(data: LandingPageData, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
${renderSeoHeadTags(data)}
  </head>
  <body>
${body}
  </body>
</html>`
}

const LANDING_COMPONENT = `import data from './landing-page.json'

const theme = {
  primary: data.theme?.primaryColor ?? '#6366f1',
  accent: data.theme?.accentColor ?? '#8b5cf6',
  bg: data.theme?.mode === 'light' ? '#f8fafc' : '#0b0f1a',
  text: data.theme?.mode === 'light' ? '#0f172a' : '#f1f5f9',
  muted: data.theme?.mode === 'light' ? 'rgba(15,23,42,0.65)' : 'rgba(241,245,249,0.65)',
}

const sectionStyle = { padding: '5rem 1.5rem', maxWidth: '72rem', margin: '0 auto' }
const cardStyle = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '1rem',
  padding: '2rem',
}

export default function LandingPage() {
  return (
    <div style={{ background: theme.bg, color: theme.text, fontFamily: data.theme?.fontFamily ?? 'system-ui, sans-serif' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <strong style={{ color: theme.primary }}>{data.navbar.logo}</strong>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          {data.navbar.links.map((link) => (
            <a key={link.label} href={link.href} style={{ color: theme.muted, fontSize: '0.875rem' }}>{link.label}</a>
          ))}
          {data.navbar.ctaText && (
            <a href={data.navbar.ctaLink || '#'} style={{ background: theme.primary, color: '#fff', padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
              {data.navbar.ctaText}
            </a>
          )}
        </div>
      </nav>

      <section style={sectionStyle}>
        <p style={{ color: theme.accent, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{data.site.description}</p>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, marginTop: '1rem' }}>{data.hero.headline}</h1>
        <p style={{ color: theme.muted, fontSize: '1.125rem', marginTop: '1.5rem', maxWidth: '36rem' }}>{data.hero.subheadline}</p>
        <a href={data.hero.buttonLink} style={{ display: 'inline-block', marginTop: '2rem', background: theme.primary, color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontWeight: 600 }}>
          {data.hero.buttonText}
        </a>
      </section>

      {data.features.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '3rem' }}>Features</h2>
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            {data.features.map((feature) => (
              <div key={feature.title} style={cardStyle}>
                <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{feature.icon}</div>
                <h3 style={{ fontWeight: 600 }}>{feature.title}</h3>
                <p style={{ color: theme.muted, fontSize: '0.875rem', marginTop: '0.5rem' }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.pricing && data.pricing.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '3rem' }}>Pricing</h2>
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {data.pricing.map((plan) => (
              <div key={plan.plan} style={{ ...cardStyle, borderColor: plan.highlighted ? theme.primary : cardStyle.border }}>
                <h3>{plan.plan}</h3>
                <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '1rem' }}>{plan.price}</p>
                <ul style={{ marginTop: '1.5rem', paddingLeft: '1rem', color: theme.muted, fontSize: '0.875rem' }}>
                  {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.testimonials && data.testimonials.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '3rem' }}>Testimonials</h2>
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            {data.testimonials.map((item) => (
              <div key={item.name} style={cardStyle}>
                <p style={{ color: theme.muted, fontSize: '0.875rem' }}>&ldquo;{item.message}&rdquo;</p>
                <p style={{ marginTop: '1rem', fontWeight: 600 }}>{item.name}</p>
                <p style={{ color: theme.muted, fontSize: '0.875rem' }}>{item.company}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '2rem 1.5rem', textAlign: 'center', color: theme.muted, fontSize: '0.875rem' }}>
        {data.footer.copyright}
      </footer>
    </div>
  )
}
`

const VUE_COMPONENT = `<script setup lang="ts">
import data from './landing-page.json'

const theme = {
  primary: data.theme?.primaryColor ?? '#6366f1',
  accent: data.theme?.accentColor ?? '#8b5cf6',
  bg: data.theme?.mode === 'light' ? '#f8fafc' : '#0b0f1a',
  text: data.theme?.mode === 'light' ? '#0f172a' : '#f1f5f9',
  muted: data.theme?.mode === 'light' ? 'rgba(15,23,42,0.65)' : 'rgba(241,245,249,0.65)',
}
</script>

<template>
  <div :style="{ background: theme.bg, color: theme.text, fontFamily: data.theme?.fontFamily || 'system-ui, sans-serif' }">
    <nav style="display:flex;justify-content:space-between;align-items:center;padding:1rem 1.5rem;border-bottom:1px solid rgba(255,255,255,0.1)">
      <strong :style="{ color: theme.primary }">{{ data.navbar.logo }}</strong>
      <div style="display:flex;gap:1.5rem;align-items:center">
        <a v-for="link in data.navbar.links" :key="link.label" :href="link.href" :style="{ color: theme.muted, fontSize: '0.875rem' }">{{ link.label }}</a>
        <a v-if="data.navbar.ctaText" :href="data.navbar.ctaLink || '#'" :style="{ background: theme.primary, color: '#fff', padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }">{{ data.navbar.ctaText }}</a>
      </div>
    </nav>

    <section style="padding:5rem 1.5rem;max-width:72rem;margin:0 auto">
      <p :style="{ color: theme.accent, fontSize: '0.875rem', textTransform: 'uppercase' }">{{ data.site.description }}</p>
      <h1 style="font-size:clamp(2rem,5vw,3.5rem);font-weight:800;margin-top:1rem">{{ data.hero.headline }}</h1>
      <p :style="{ color: theme.muted, fontSize: '1.125rem', marginTop: '1.5rem' }">{{ data.hero.subheadline }}</p>
      <a :href="data.hero.buttonLink" :style="{ display: 'inline-block', marginTop: '2rem', background: theme.primary, color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '0.75rem' }">{{ data.hero.buttonText }}</a>
    </section>

    <section v-if="data.features.length" style="padding:5rem 1.5rem;max-width:72rem;margin:0 auto">
      <h2 style="text-align:center;font-size:2rem;margin-bottom:3rem">Features</h2>
      <div style="display:grid;gap:1.5rem;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
        <div v-for="feature in data.features" :key="feature.title" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:1rem;padding:2rem">
          <div style="font-size:1.5rem;margin-bottom:1rem">{{ feature.icon }}</div>
          <h3 style="font-weight:600">{{ feature.title }}</h3>
          <p :style="{ color: theme.muted, fontSize: '0.875rem', marginTop: '0.5rem' }">{{ feature.description }}</p>
        </div>
      </div>
    </section>

    <footer style="border-top:1px solid rgba(255,255,255,0.1);padding:2rem 1.5rem;text-align:center;color:rgba(241,245,249,0.65);font-size:0.875rem">
      {{ data.footer.copyright }}
    </footer>
  </div>
</template>
`

function jsonFile(data: LandingPageData): string {
  return JSON.stringify(data, null, 2)
}

export function generateReactBundle(data: LandingPageData, projectName: string): ExportBundle {
  return {
    files: {
      'package.json': JSON.stringify(
        {
          name: projectName,
          private: true,
          version: '1.0.0',
          type: 'module',
          scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
          dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
          devDependencies: {
            '@types/react': '^19.0.2',
            '@types/react-dom': '^19.0.2',
            '@vitejs/plugin-react': '^4.3.4',
            typescript: '^5.6.2',
            vite: '^6.0.5',
          },
        },
        null,
        2
      ),
      'index.html': htmlShell(
        data,
        `    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>`
      ),
      'src/main.tsx': `import { createRoot } from 'react-dom/client'
import LandingPage from './LandingPage'

createRoot(document.getElementById('root')!).render(<LandingPage />)`,
      'src/LandingPage.tsx': LANDING_COMPONENT,
      'src/landing-page.json': jsonFile(data),
      'vite.config.ts': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`,
      'README.md': `# ${data.site.title} — React Export

Generated by Landing Page Generator.

\`\`\`bash
npm install
npm run dev
\`\`\`
`,
      ...seoFiles(data),
    },
  }
}

export function generateNextBundle(data: LandingPageData, projectName: string): ExportBundle {
  const seo = resolveSeo(data)
  const ogImage = seo.openGraph?.image ?? ''
  return {
    files: {
      'package.json': JSON.stringify(
        {
          name: projectName,
          private: true,
          version: '1.0.0',
          scripts: { dev: 'next dev', build: 'next build', start: 'next start' },
          dependencies: { next: '^15.1.0', react: '^19.0.0', 'react-dom': '^19.0.0' },
          devDependencies: { typescript: '^5.6.2', '@types/node': '^22.0.0', '@types/react': '^19.0.2' },
        },
        null,
        2
      ),
      'app/layout.tsx': `export const metadata = {
  title: '${(seo.title ?? data.site.title).replace(/'/g, "\\'")}',
  description: '${(seo.description ?? data.site.description).replace(/'/g, "\\'")}',
  keywords: ${JSON.stringify(seo.keywords ?? [])},
  robots: '${seo.robots ?? 'index, follow'}',
  alternates: { canonical: '${(seo.canonicalUrl ?? '').replace(/'/g, "\\'")}' },
  openGraph: {
    title: '${(seo.openGraph?.title ?? data.site.title).replace(/'/g, "\\'")}',
    description: '${(seo.openGraph?.description ?? data.site.description).replace(/'/g, "\\'")}',
    url: '${(seo.openGraph?.url ?? seo.canonicalUrl ?? '').replace(/'/g, "\\'")}',
    siteName: '${(seo.openGraph?.siteName ?? data.navbar.logo).replace(/'/g, "\\'")}',
    type: '${seo.openGraph?.type ?? 'website'}',
    images: ${ogImage ? `[{ url: '${ogImage.replace(/'/g, "\\'")}' }]` : '[]'},
  },
  twitter: {
    card: '${seo.twitter?.card ?? 'summary_large_image'}',
    title: '${(seo.twitter?.title ?? seo.title ?? data.site.title).replace(/'/g, "\\'")}',
    description: '${(seo.twitter?.description ?? seo.description ?? data.site.description).replace(/'/g, "\\'")}',
    images: ${ogImage ? `['${ogImage.replace(/'/g, "\\'")}']` : '[]'},
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}`,
      'app/page.tsx': `import LandingPage from '../components/LandingPage'

export default function Page() {
  return <LandingPage />
}`,
      'components/LandingPage.tsx': LANDING_COMPONENT.replace(
        "import data from './landing-page.json'",
        "import data from '../data/landing-page.json'"
      ),
      'data/landing-page.json': jsonFile(data),
      'next.config.ts': `import type { NextConfig } from 'next'

const nextConfig: NextConfig = {}

export default nextConfig`,
      'tsconfig.json': JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2017',
            lib: ['dom', 'dom.iterable', 'esnext'],
            allowJs: true,
            skipLibCheck: true,
            strict: true,
            noEmit: true,
            esModuleInterop: true,
            module: 'esnext',
            moduleResolution: 'bundler',
            resolveJsonModule: true,
            isolatedModules: true,
            jsx: 'preserve',
            incremental: true,
            plugins: [{ name: 'next' }],
            paths: { '@/*': ['./*'] },
          },
          include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
          exclude: ['node_modules'],
        },
        null,
        2
      ),
      'README.md': `# ${data.site.title} — Next.js Export

Generated by Landing Page Generator.

\`\`\`bash
npm install
npm run dev
\`\`\`
`,
      ...seoFiles(data),
    },
  }
}

export function generateVueBundle(data: LandingPageData, projectName: string): ExportBundle {
  return {
    files: {
      'package.json': JSON.stringify(
        {
          name: projectName,
          private: true,
          version: '1.0.0',
          type: 'module',
          scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
          dependencies: { vue: '^3.5.0' },
          devDependencies: {
            '@vitejs/plugin-vue': '^5.2.0',
            typescript: '^5.6.2',
            vite: '^6.0.5',
            'vue-tsc': '^2.2.0',
          },
        },
        null,
        2
      ),
      'index.html': htmlShell(
        data,
        `    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>`
      ),
      'src/main.ts': `import { createApp } from 'vue'
import LandingPage from './LandingPage.vue'

createApp(LandingPage).mount('#app')`,
      'src/LandingPage.vue': VUE_COMPONENT,
      'src/landing-page.json': jsonFile(data),
      'vite.config.ts': `import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})`,
      'README.md': `# ${data.site.title} — Vue Export

Generated by Landing Page Generator.

\`\`\`bash
npm install
npm run dev
\`\`\`
`,
      ...seoFiles(data),
    },
  }
}
