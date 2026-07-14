import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useEditorHistory } from './useEditorHistory'

describe('useEditorHistory', () => {
  it('supports undo and redo', () => {
    const { result } = renderHook(() => useEditorHistory('{"a":1}'))

    act(() => {
      result.current.setValue('{"a":2}')
    })
    act(() => {
      result.current.setValue('{"a":3}')
    })

    expect(result.current.value).toBe('{"a":3}')
    expect(result.current.canUndo).toBe(true)

    act(() => {
      result.current.undo()
    })
    expect(result.current.value).toBe('{"a":2}')
    expect(result.current.canRedo).toBe(true)

    act(() => {
      result.current.redo()
    })
    expect(result.current.value).toBe('{"a":3}')
  })

  it('resets history when reset is called', () => {
    const { result } = renderHook(() => useEditorHistory('{"a":1}'))

    act(() => {
      result.current.setValue('{"a":2}')
      result.current.reset('{"fresh":true}')
    })

    expect(result.current.value).toBe('{"fresh":true}')
    expect(result.current.canUndo).toBe(false)
    expect(result.current.canRedo).toBe(false)
  })
})
