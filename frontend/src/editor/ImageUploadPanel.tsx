import { useRef, useState, type DragEvent } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronDownIcon,
  CloudArrowUpIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import { uploadImage } from '../services/api'
import type { ImageTarget } from '../utils/imageConfig'

interface Props {
  builderTheme: BuilderTheme
  disabled?: boolean
  onUploaded: (
    target: ImageTarget,
    url: string,
    alt: string
  ) => void
}

const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export default function ImageUploadPanel({
  builderTheme,
  disabled = false,
  onUploaded,
}: Props) {
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState<ImageTarget>('hero')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const isDark = builderTheme === 'dark'

  const handleFile = async (file?: File) => {
    if (!file || disabled || uploading) return
    setError(null)

    if (!acceptedTypes.includes(file.type)) {
      setError('Use a JPEG, PNG, WebP, or GIF image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be 10 MB or smaller.')
      return
    }

    setUploading(true)
    try {
      const uploaded = await uploadImage(file)
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
      onUploaded(target, uploaded.url, alt || 'Uploaded image')
    } catch (uploadError) {
      setError((uploadError as Error).message)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void handleFile(event.dataTransfer.files[0])
  }

  return (
    <div
      className={`border-b ${
        isDark ? 'border-white/5' : 'border-slate-200/80'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition ${
          isDark ? 'hover:bg-white/5' : 'hover:bg-indigo-50/60'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <PhotoIcon className="h-4 w-4 text-indigo-400" />
          Image Upload
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-4 pb-4"
        >
          <label htmlFor="image-upload-target" className="mb-2 block text-xs font-medium opacity-70">
            Add image to
          </label>
          <select
            id="image-upload-target"
            value={target}
            onChange={(event) => setTarget(event.target.value as ImageTarget)}
            className="builder-input mb-3 w-full"
            disabled={disabled || uploading}
          >
            <option value="hero">Hero image</option>
            <option value="gallery">Gallery (append image)</option>
          </select>

          <div
            onDragEnter={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border border-dashed p-5 text-center transition ${
              dragging
                ? 'border-indigo-400 bg-indigo-500/10'
                : isDark
                  ? 'border-white/15 bg-white/[0.03]'
                  : 'border-slate-300 bg-white/50'
            }`}
          >
            <CloudArrowUpIcon className="mx-auto h-7 w-7 text-indigo-400" />
            <p className="mt-2 text-xs opacity-70">
              Drop an image here or choose a file
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || uploading}
              className="mt-3 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? 'Uploading…' : 'Choose image'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              aria-label="Choose image file"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
            <p className="mt-2 text-[11px] opacity-45">
              JPEG, PNG, WebP or GIF · Max 10 MB
            </p>
          </div>

          {disabled && (
            <p className="mt-2 text-xs text-amber-500">
              Fix JSON errors before uploading.
            </p>
          )}
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </motion.div>
      )}
    </div>
  )
}
