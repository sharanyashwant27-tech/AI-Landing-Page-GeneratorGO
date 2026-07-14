import type { Variants, Transition } from 'framer-motion'

export type RevealAnimation = 'fade' | 'slide' | 'slideLeft' | 'slideRight' | 'scale'

export const springEase = [0.22, 1, 0.36, 1] as const

export const REVEAL_VIEWPORT = {
  once: true,
  margin: '-80px',
} as const

export function staggerDelay(index: number, reduceMotion: boolean, step = 0.08): number {
  return reduceMotion ? 0 : index * step
}

export function revealTransition(
  index: number,
  reduceMotion: boolean,
  duration = 0.55
): Transition {
  return {
    delay: staggerDelay(index, reduceMotion),
    duration: reduceMotion ? 0 : duration,
    ease: springEase,
  }
}

function staggerVisible(index: number, reduceMotion: boolean, duration = 0.55) {
  return {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: revealTransition(index, reduceMotion, duration),
  }
}

export function getRevealVariants(
  animation: RevealAnimation,
  reduceMotion: boolean
): Variants {
  if (reduceMotion) {
    return {
      hidden: { opacity: 1, x: 0, y: 0, scale: 1 },
      visible: () => ({ opacity: 1, x: 0, y: 0, scale: 1 }),
    }
  }

  switch (animation) {
    case 'fade':
      return {
        hidden: { opacity: 0 },
        visible: (i: number) => ({
          opacity: 1,
          transition: revealTransition(i, reduceMotion, 0.6),
        }),
      }
    case 'slideLeft':
      return {
        hidden: { opacity: 0, x: -48 },
        visible: (i: number) => ({
          ...staggerVisible(i, reduceMotion),
        }),
      }
    case 'slideRight':
      return {
        hidden: { opacity: 0, x: 48 },
        visible: (i: number) => ({
          ...staggerVisible(i, reduceMotion),
        }),
      }
    case 'scale':
      return {
        hidden: { opacity: 0, scale: 0.88 },
        visible: (i: number) => ({
          ...staggerVisible(i, reduceMotion, 0.5),
        }),
      }
    case 'slide':
    default:
      return {
        hidden: { opacity: 0, y: 40 },
        visible: (i: number) => ({
          ...staggerVisible(i, reduceMotion),
        }),
      }
  }
}

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.55, ease: springEase },
  }),
}

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } },
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: springEase } },
}

export const slideInLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.08, duration: 0.55, ease: springEase },
  }),
}

export const slideInRight = {
  hidden: { opacity: 0, x: 40 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.08, duration: 0.55, ease: springEase },
  }),
}

export interface ParsedStatValue {
  prefix: string
  value: number
  suffix: string
  decimals: number
  raw: boolean
}

export function parseStatValue(input: string): ParsedStatValue {
  const match = input.trim().match(/^([^\d.-]*)(-?\d+(?:\.\d+)?)(.*)$/)
  if (!match) {
    return { prefix: '', value: 0, suffix: input, decimals: 0, raw: true }
  }

  const numeric = match[2]
  const decimals = numeric.includes('.') ? numeric.split('.')[1].length : 0

  return {
    prefix: match[1],
    value: Number(numeric),
    suffix: match[3],
    decimals,
    raw: false,
  }
}

export function formatStatValue(
  value: number,
  parsed: Pick<ParsedStatValue, 'prefix' | 'suffix' | 'decimals'>
): string {
  const formatted =
    parsed.decimals > 0 ? value.toFixed(parsed.decimals) : String(Math.round(value))
  return `${parsed.prefix}${formatted}${parsed.suffix}`
}
