import JSZip from 'jszip'
import type { LandingPageData } from '../../types/landing'
import { generateHTML } from './htmlExporter'
import {
  generateNextBundle,
  generateReactBundle,
  generateVueBundle,
} from './frameworkExporter'
import { downloadBlob, downloadFile, slugify } from './utils'
import { generateRobotsTxt, generateSitemapXml } from '../seo/renderSeo'
import { resolveSeo } from '../seoGenerator'

export type ExportFormat = 'html' | 'react' | 'nextjs' | 'vue' | 'json' | 'zip'

export interface ExportOptions {
  data: LandingPageData
  jsonText: string
  projectName: string
}

function getSlug(projectName: string): string {
  return slugify(projectName)
}

function addBundleToZip(zip: JSZip, folder: string, files: Record<string, string>): void {
  const root = zip.folder(folder)
  if (!root) return
  for (const [path, content] of Object.entries(files)) {
    root.file(path, content)
  }
}

export async function exportLandingPage(
  format: ExportFormat,
  options: ExportOptions
): Promise<void> {
  const slug = getSlug(options.projectName)
  const json = options.jsonText
  const { data } = options

  switch (format) {
    case 'json':
      downloadFile(`${slug}.json`, json, 'application/json')
      return

    case 'html':
      downloadFile(`${slug}.html`, generateHTML(data), 'text/html')
      return

    case 'react': {
      const bundle = generateReactBundle(data, slug)
      const zip = new JSZip()
      addBundleToZip(zip, slug, bundle.files)
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(`${slug}-react.zip`, blob)
      return
    }

    case 'nextjs': {
      const bundle = generateNextBundle(data, slug)
      const zip = new JSZip()
      addBundleToZip(zip, slug, bundle.files)
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(`${slug}-nextjs.zip`, blob)
      return
    }

    case 'vue': {
      const bundle = generateVueBundle(data, slug)
      const zip = new JSZip()
      addBundleToZip(zip, slug, bundle.files)
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(`${slug}-vue.zip`, blob)
      return
    }

    case 'zip': {
      const zip = new JSZip()
      const seo = resolveSeo(data)
      const canonicalUrl = seo.canonicalUrl ?? `https://${slug}.example.com`
      zip.file(`${slug}.html`, generateHTML(data))
      zip.file(`${slug}.json`, json)
      zip.file('robots.txt', generateRobotsTxt(canonicalUrl))
      zip.file('sitemap.xml', generateSitemapXml(canonicalUrl))
      zip.file('README.md', `# ${data.site.title}

Exported from Landing Page Generator.

## Contents
- \`${slug}.html\` — Standalone static page with SEO meta tags
- \`${slug}.json\` — Landing page configuration
- \`robots.txt\` — Search engine crawl rules
- \`sitemap.xml\` — Sitemap for search indexing
- \`react/\` — React + Vite starter
- \`nextjs/\` — Next.js App Router starter
- \`vue/\` — Vue 3 + Vite starter

Open the HTML file in a browser, or unzip a framework folder and run \`npm install && npm run dev\`.
`)
      addBundleToZip(zip, 'react', generateReactBundle(data, slug).files)
      addBundleToZip(zip, 'nextjs', generateNextBundle(data, slug).files)
      addBundleToZip(zip, 'vue', generateVueBundle(data, slug).files)
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(`${slug}-export.zip`, blob)
      return
    }
  }
}

export const EXPORT_FORMATS: { id: ExportFormat; label: string; description: string }[] = [
  { id: 'html', label: 'HTML', description: 'Standalone static page' },
  { id: 'react', label: 'React', description: 'Vite + React project ZIP' },
  { id: 'nextjs', label: 'Next.js', description: 'App Router project ZIP' },
  { id: 'vue', label: 'Vue', description: 'Vue 3 + Vite project ZIP' },
  { id: 'json', label: 'JSON', description: 'Raw configuration file' },
  { id: 'zip', label: 'ZIP', description: 'All formats bundled' },
]
