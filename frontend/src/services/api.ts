import type { LandingPageData, SavedConfig, ConfigVersion } from '../types/landing'
import {
  validateLandingPageJson,
  type ValidationResult,
} from './validation'

const API_BASE = '/api'

export type { ValidationResult, ValidationError } from './validation'
export { validateLandingPageJson, formatValidationErrors } from './validation'

export async function listConfigs(query?: string): Promise<SavedConfig[]> {
  const url = query?.trim()
    ? `${API_BASE}/project?q=${encodeURIComponent(query.trim())}`
    : `${API_BASE}/project`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch projects')
  return res.json()
}

export async function getConfig(id: string): Promise<SavedConfig> {
  const res = await fetch(`${API_BASE}/project?id=${encodeURIComponent(id)}`)
  if (!res.ok) throw new Error('Failed to fetch project')
  return res.json()
}

export async function saveConfig(name: string, config: string): Promise<SavedConfig> {
  const res = await fetch(`${API_BASE}/project`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to save project')
  }
  return res.json()
}

export async function updateConfig(
  id: string,
  name: string,
  config: string
): Promise<SavedConfig> {
  const res = await fetch(`${API_BASE}/project/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to update project')
  }
  return res.json()
}

export async function deleteConfig(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/project/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete project')
}

export async function duplicateConfig(id: string): Promise<SavedConfig> {
  const res = await fetch(`${API_BASE}/configs/${id}/duplicate`, { method: 'POST' })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error || 'Failed to duplicate project')
  }
  return res.json()
}

export async function importConfig(name: string, config: string): Promise<SavedConfig> {
  const res = await fetch(`${API_BASE}/configs/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error || 'Failed to import project')
  }
  return res.json()
}

export async function autosaveConfig(
  id: string,
  name: string,
  config: string
): Promise<{ autosaved: boolean; updated_at?: string }> {
  const res = await fetch(`${API_BASE}/configs/${id}/autosave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error || 'Autosave failed')
  }
  return res.json()
}

export async function listVersions(pageId: string): Promise<ConfigVersion[]> {
  const res = await fetch(`${API_BASE}/configs/${pageId}/versions`)
  if (!res.ok) throw new Error('Failed to fetch version history')
  return res.json()
}

export async function restoreVersion(
  pageId: string,
  versionId: string
): Promise<SavedConfig> {
  const res = await fetch(
    `${API_BASE}/configs/${pageId}/versions/${versionId}/restore`,
    { method: 'POST' }
  )
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error || 'Failed to restore version')
  }
  return res.json()
}

export async function downloadConfigExport(id: string, filename: string): Promise<void> {
  const res = await fetch(`${API_BASE}/configs/${id}/export`)
  if (!res.ok) throw new Error('Failed to export project')
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename.endsWith('.json') ? filename : `${filename}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export type ExportFormat = 'html' | 'json' | 'zip'

export async function exportProject(
  format: ExportFormat,
  config: string,
  name: string
): Promise<Blob> {
  const res = await fetch(`${API_BASE}/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ format, config, name }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error || 'Export failed')
  }
  return res.blob()
}

export interface GenerateJsonResult {
  config: LandingPageData
  template_id: string
  brand: string
  location?: string
  summary: string
  json: string
}

export async function generateLandingJson(description: string): Promise<GenerateJsonResult> {
  const res = await fetch(`${API_BASE}/generate-json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.error || 'Failed to generate landing page')
  }
  return res.json()
}

export interface UploadedImage {
  url: string
  filename: string
  content_type: string
  size: number
}

export async function uploadImage(file: File): Promise<UploadedImage> {
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.error || 'Failed to upload image')
  }

  return res.json()
}

export async function validateConfigRemote(config: string): Promise<ValidationResult> {
  const res = await fetch(`${API_BASE}/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config }),
  })
  const data = await res.json()
  if (data.valid) {
    return validateLandingPageJson(config)
  }
  return {
    valid: false,
    data: null,
    errors: data.errors ?? [{ path: 'root', message: data.error ?? 'Validation failed' }],
  }
}

export function parseConfig(json: string): LandingPageData | null {
  return validateLandingPageJson(json).data
}

export function validateConfig(json: string): ValidationResult {
  return validateLandingPageJson(json)
}
