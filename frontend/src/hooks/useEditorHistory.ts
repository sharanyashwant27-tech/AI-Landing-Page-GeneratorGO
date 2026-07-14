import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const MAX_HISTORY = 100
const COALESCE_MS = 400

export interface EditorHistoryApi {
  value: string
  setValue: (next: string, options?: { coalesce?: boolean }) => void
  replaceValue: (next: string) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  reset: (next: string) => void
}

export function useEditorHistory(initial: string): EditorHistoryApi {
  const [value, setValueState] = useState(initial)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  const pastRef = useRef<string[]>([])
  const futureRef = useRef<string[]>([])
  const presentRef = useRef(initial)
  const coalesceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingCheckpoint = useRef<string | null>(null)

  const syncFlags = useCallback(() => {
    setCanUndo(pastRef.current.length > 0)
    setCanRedo(futureRef.current.length > 0)
  }, [])

  const flushCoalesce = useCallback(() => {
    if (coalesceTimer.current) {
      clearTimeout(coalesceTimer.current)
      coalesceTimer.current = null
    }
    if (pendingCheckpoint.current != null) {
      const checkpoint = pendingCheckpoint.current
      pendingCheckpoint.current = null
      if (checkpoint !== presentRef.current) {
        pastRef.current = [...pastRef.current, presentRef.current].slice(-MAX_HISTORY)
        presentRef.current = checkpoint
        futureRef.current = []
        syncFlags()
      }
    }
  }, [syncFlags])

  const commit = useCallback(
    (next: string, coalesce: boolean) => {
      if (next === presentRef.current && pendingCheckpoint.current == null) return

      if (coalesce) {
        if (pendingCheckpoint.current == null) {
          pastRef.current = [...pastRef.current, presentRef.current].slice(-MAX_HISTORY)
        }
        pendingCheckpoint.current = next
        presentRef.current = next
        setValueState(next)
        futureRef.current = []
        syncFlags()

        if (coalesceTimer.current) clearTimeout(coalesceTimer.current)
        coalesceTimer.current = setTimeout(() => {
          pendingCheckpoint.current = null
          coalesceTimer.current = null
        }, COALESCE_MS)
        return
      }

      flushCoalesce()
      if (next === presentRef.current) return
      pastRef.current = [...pastRef.current, presentRef.current].slice(-MAX_HISTORY)
      presentRef.current = next
      futureRef.current = []
      setValueState(next)
      syncFlags()
    },
    [flushCoalesce, syncFlags]
  )

  const setValue = useCallback(
    (next: string, options?: { coalesce?: boolean }) => {
      commit(next, Boolean(options?.coalesce))
    },
    [commit]
  )

  const replaceValue = useCallback(
    (next: string) => {
      commit(next, false)
    },
    [commit]
  )

  const reset = useCallback(
    (next: string) => {
      if (coalesceTimer.current) {
        clearTimeout(coalesceTimer.current)
        coalesceTimer.current = null
      }
      pendingCheckpoint.current = null
      pastRef.current = []
      futureRef.current = []
      presentRef.current = next
      setValueState(next)
      syncFlags()
    },
    [syncFlags]
  )

  const undo = useCallback(() => {
    flushCoalesce()
    const previous = pastRef.current.pop()
    if (previous == null) return
    futureRef.current = [presentRef.current, ...futureRef.current].slice(0, MAX_HISTORY)
    presentRef.current = previous
    setValueState(previous)
    syncFlags()
  }, [flushCoalesce, syncFlags])

  const redo = useCallback(() => {
    flushCoalesce()
    const [next, ...rest] = futureRef.current
    if (next == null) return
    pastRef.current = [...pastRef.current, presentRef.current].slice(-MAX_HISTORY)
    futureRef.current = rest
    presentRef.current = next
    setValueState(next)
    syncFlags()
  }, [flushCoalesce, syncFlags])

  useEffect(
    () => () => {
      if (coalesceTimer.current) clearTimeout(coalesceTimer.current)
    },
    []
  )

  return useMemo(
    () => ({
      value,
      setValue,
      replaceValue,
      undo,
      redo,
      canUndo,
      canRedo,
      reset,
    }),
    [value, setValue, replaceValue, undo, redo, canUndo, canRedo, reset]
  )
}
