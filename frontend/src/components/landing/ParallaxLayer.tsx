import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface Props {
  children: ReactNode
  strength?: number
  className?: string
}

export default function ParallaxLayer({ children, strength = 50, className = '' }: Props) {
  const reduceMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], [strength, -strength])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.02, 1, 0.98])

  if (reduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div ref={ref} style={{ y, scale }} className={className}>
      {children}
    </motion.div>
  )
}
