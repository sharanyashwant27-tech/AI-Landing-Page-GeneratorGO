import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useSpring, useTransform } from 'framer-motion'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { formatStatValue, parseStatValue } from '../../utils/animations'

interface Props {
  value: string
  className?: string
  style?: React.CSSProperties
}

export default function AnimatedCounter({ value, className = '', style }: Props) {
  const reduceMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const parsed = parseStatValue(value)
  const [display, setDisplay] = useState(parsed.raw ? value : formatStatValue(0, parsed))

  const spring = useSpring(0, {
    stiffness: 90,
    damping: 22,
    mass: 0.8,
  })

  const rounded = useTransform(spring, (latest) =>
    formatStatValue(latest, parsed)
  )

  useEffect(() => {
    if (parsed.raw || reduceMotion) {
      setDisplay(value)
      return
    }

    const unsubscribe = rounded.on('change', (latest) => setDisplay(latest))
    return () => unsubscribe()
  }, [parsed, reduceMotion, rounded, value])

  useEffect(() => {
    if (!inView || parsed.raw || reduceMotion) return
    spring.set(parsed.value)
  }, [inView, parsed, reduceMotion, spring])

  return (
    <motion.span
      ref={ref}
      className={className}
      style={style}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
      animate={reduceMotion ? undefined : inView ? { opacity: 1, scale: 1 } : undefined}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {display}
    </motion.span>
  )
}
