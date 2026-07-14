import { useEffect, useRef, useState } from 'react'
import { autosaveConfig } from '../services/api'

export type AutosaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error'

interface Options {
  projectId: string | null
  name: string
  config: string
  enabled: boolean
  delayMs?: number
}

export function useAutosave({
  projectId,
  name,
  config,
  enabled,
  delayMs = 3000,
}: Options) {
  const [status, setStatus] = useState<AutosaveStatus>('idle')
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const snapshotRef = useRef({ projectId, name, config })

  useEffect(() => {
    snapshotRef.current = { projectId, name, config }
  }, [projectId, name, config])

  useEffect(() => {
    if (!enabled || !projectId) {
      setStatus('idle')
      return
    }

    setStatus('pending')
    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(() => {
      void (async () => {
        const snap = snapshotRef.current
        if (!snap.projectId) return
        setStatus('saving')
        try {
          const result = await autosaveConfig(snap.projectId, snap.name, snap.config)
          if (result.autosaved) {
            setLastSavedAt(new Date(result.updated_at ?? Date.now()))
            setStatus('saved')
          } else {
            setStatus('idle')
          }
        } catch {
          setStatus('error')
        }
      })()
    }, delayMs)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [projectId, name, config, enabled, delayMs])

  return { status, lastSavedAt }
}
