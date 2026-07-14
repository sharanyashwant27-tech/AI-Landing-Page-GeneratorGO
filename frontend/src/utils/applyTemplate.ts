import { getTemplateJSON, type TemplateId } from '../data/templates'

export function applyTemplate(id: TemplateId): string {
  return getTemplateJSON(id)
}

export function getCurrentTemplate(jsonText: string): TemplateId | null {
  try {
    const data = JSON.parse(jsonText) as { template?: string }
    const id = data.template
    const valid: TemplateId[] = [
      'startup',
      'restaurant',
      'coffee-shop',
      'gym',
      'medical',
      'travel',
      'school',
      'real-estate',
      'ngo',
      'law-firm',
    ]
    if (id && valid.includes(id as TemplateId)) {
      return id as TemplateId
    }
    return null
  } catch {
    return null
  }
}
