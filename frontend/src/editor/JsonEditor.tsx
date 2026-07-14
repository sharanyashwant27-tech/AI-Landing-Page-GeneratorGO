import { useRef } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ClipboardDocumentIcon,
  ClipboardDocumentCheckIcon,
  ArrowPathIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline'
import type { ValidationError } from '../services/validation'
import { downloadFile, slugify } from '../services/export/utils'

interface Props {
  value: string
  onChange: (value: string) => void
  onUpload: (content: string) => void
  onPaste: () => void
  onReset: () => void
  onCopy?: () => void
  projectName?: string
  isValid: boolean
  errorMessage?: string
  validationErrors?: ValidationError[]
}

export default function JsonEditor({
  value,
  onChange,
  onUpload,
  onPaste,
  onReset,
  onCopy,
  projectName = 'landing-page',
  isValid,
  errorMessage,
  validationErrors = [],
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      const content = ev.target?.result as string
      onUpload(content)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      onCopy?.()
    } catch {
      /* parent may show toast */
    }
  }

  const handleDownload = () => {
    downloadFile(`${slugify(projectName)}.json`, value, 'application/json')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium opacity-80">JSON Configuration</span>
          <motion.span
            layout
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isValid
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {isValid ? 'Valid' : 'Invalid'}
          </motion.span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1">
          {[
            {
              icon: ArrowUpTrayIcon,
              label: 'Import',
              action: () => fileInputRef.current?.click(),
            },
            { icon: ClipboardDocumentCheckIcon, label: 'Copy', action: () => void handleCopy() },
            { icon: ArrowDownTrayIcon, label: 'Download', action: handleDownload },
            { icon: ClipboardDocumentIcon, label: 'Paste', action: onPaste },
            { icon: ArrowPathIcon, label: 'Reset', action: onReset },
          ].map(({ icon: Icon, label, action }) => (
            <motion.button
              key={label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={action}
              className="builder-btn builder-btn-ghost flex items-center gap-1.5"
              title={label}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{label}</span>
            </motion.button>
          ))}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {!isValid && validationErrors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="border-b border-red-500/20 bg-red-500/10 px-4 py-3"
        >
          <div className="mb-2 flex items-center gap-2">
            <ExclamationCircleIcon className="h-4 w-4 text-red-400" />
            <p className="text-xs font-semibold uppercase tracking-wide text-red-400">
              {errorMessage ?? 'Validation errors'}
            </p>
          </div>
          <ul className="space-y-1.5">
            {validationErrors.slice(0, 10).map((err, i) => (
              <li
                key={`${err.path}-${i}`}
                className="flex items-start gap-2 text-sm text-red-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                <span>{err.message}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        aria-label="Landing page JSON configuration"
        aria-invalid={!isValid}
        className="json-editor scrollbar-thin flex-1 resize-none p-5 text-sm leading-relaxed outline-none"
        placeholder="Paste or edit your landing page JSON configuration here..."
      />
    </div>
  )
}
