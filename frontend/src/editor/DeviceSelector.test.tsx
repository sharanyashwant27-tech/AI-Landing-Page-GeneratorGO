import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DeviceSelector from './DeviceSelector'

afterEach(() => {
  cleanup()
})

describe('DeviceSelector', () => {
  it('renders all preview devices and calls onChange', () => {
    const onChange = vi.fn()

    render(<DeviceSelector value="desktop" onChange={onChange} builderTheme="dark" />)

    expect(screen.getByRole('group', { name: /preview device/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /mobile preview/i }))
    expect(onChange).toHaveBeenCalledWith('mobile')

    fireEvent.click(screen.getByRole('button', { name: /tablet preview/i }))
    expect(onChange).toHaveBeenCalledWith('tablet')
  })

  it('marks the active device with aria-pressed', () => {
    render(<DeviceSelector value="tablet" onChange={vi.fn()} builderTheme="light" />)

    expect(screen.getByRole('button', { name: /tablet preview/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /desktop preview/i })).toHaveAttribute('aria-pressed', 'false')
  })
})
