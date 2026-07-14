import { useReducedMotion } from 'framer-motion'

/** Prefer Framer's hook so motion components stay in sync with the preference. */
export function usePrefersReducedMotion(): boolean {
  return Boolean(useReducedMotion())
}
