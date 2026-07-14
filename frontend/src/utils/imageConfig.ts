import type { LandingPageData } from '../types/landing'

export type ImageTarget = 'hero' | 'gallery'

export function applyUploadedImageToJson(
  jsonText: string,
  target: ImageTarget,
  url: string,
  alt: string
): string {
  try {
    const data = JSON.parse(jsonText) as LandingPageData

    switch (target) {
      case 'hero':
        data.hero.image = url
        break
      case 'gallery':
        if (!data.gallery) {
          data.gallery = {
            title: 'Gallery',
            subtitle: 'Explore our latest work.',
            images: [],
          }
        }
        data.gallery.images.push({ src: url, alt })
        break
    }

    return JSON.stringify(data, null, 2)
  } catch {
    return jsonText
  }
}
