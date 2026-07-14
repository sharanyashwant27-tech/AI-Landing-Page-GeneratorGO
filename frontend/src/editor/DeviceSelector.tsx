import {
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  DeviceTabletIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile'

interface Props {
  value: PreviewDevice
  onChange: (device: PreviewDevice) => void
  builderTheme: BuilderTheme
}

const OPTIONS: Array<{
  id: PreviewDevice
  label: string
  icon: typeof ComputerDesktopIcon
}> = [
  { id: 'desktop', label: 'Desktop', icon: ComputerDesktopIcon },
  { id: 'tablet', label: 'Tablet', icon: DeviceTabletIcon },
  { id: 'mobile', label: 'Mobile', icon: DevicePhoneMobileIcon },
]

export const DEVICE_WIDTHS: Record<PreviewDevice, string | undefined> = {
  desktop: undefined,
  tablet: '768px',
  mobile: '390px',
}

export default function DeviceSelector({ value, onChange, builderTheme }: Props) {
  const isDark = builderTheme === 'dark'

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border p-1"
      role="group"
      aria-label="Preview device"
      style={{
        borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(148,163,184,0.4)',
        background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.7)',
      }}
    >
      {OPTIONS.map(({ id, label, icon: Icon }) => {
        const active = value === id
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={`${label} preview`}
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              active
                ? 'bg-indigo-500 text-white shadow'
                : isDark
                  ? 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  : 'text-slate-500 hover:bg-indigo-50 hover:text-slate-700'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            <span className="hidden lg:inline">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
