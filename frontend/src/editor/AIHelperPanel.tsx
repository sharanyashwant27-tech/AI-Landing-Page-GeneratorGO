import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronDownIcon,
  SparklesIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import { generateLandingJson } from '../services/api'

const EXAMPLE_PROMPTS = [
  'Coffee shop in London',
  'Luxury Hotel',
  'Gym',
  'Hospital',
  'School',
] as const

export function getExamplePrompts(): readonly string[] {
  return EXAMPLE_PROMPTS
}

interface Props {
  builderTheme: BuilderTheme
  onGenerated: (json: string, brand: string, summary: string) => void
}

export default function AIHelperPanel({ builderTheme, onGenerated }: Props) {
  const [open, setOpen] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isDark = builderTheme === 'dark'
  const examples = getExamplePrompts()

  const handleGenerate = async () => {
    if (!prompt.trim() || generating) return
    setError(null)
    setGenerating(true)

    try {
      const result = await generateLandingJson(prompt)
      onGenerated(result.json, result.brand, result.summary)
      setPrompt('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setGenerating(false)
    }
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
          <SparklesIcon className="h-4 w-4 text-violet-400" />
          AI Helper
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
          <p className={`mb-3 text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Describe your business and we&apos;ll generate a tailored landing page instantly.
          </p>

          <label htmlFor="ai-helper-prompt" className="sr-only">
            Describe your business
          </label>
          <textarea
            id="ai-helper-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Coffee shop in London"
            rows={3}
            className="builder-input mb-3 w-full resize-none"
            disabled={generating}
          />

          <div className="mb-3 flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setPrompt(example)}
                className={`rounded-full px-3 py-1 text-xs transition ${
                  isDark
                    ? 'bg-white/10 text-slate-300 hover:bg-white/15'
                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                {example}
              </button>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: generating ? 1 : 1.02 }}
            whileTap={{ scale: generating ? 1 : 0.98 }}
            onClick={() => void handleGenerate()}
            disabled={!prompt.trim() || generating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generating ? (
              <>
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <SparklesIcon className="h-4 w-4" />
                Generate Landing Page
              </>
            )}
          </motion.button>

          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </motion.div>
      )}
    </div>
  )
}
