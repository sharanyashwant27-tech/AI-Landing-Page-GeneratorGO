import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import {
  getRevealVariants,
  REVEAL_VIEWPORT,
  type RevealAnimation,
} from '../../utils/animations'

interface Props extends Omit<HTMLMotionProps<'div'>, 'variants'> {
  children: ReactNode
  animation?: RevealAnimation
  index?: number
  className?: string
}

export default function ScrollReveal({
  children,
  animation = 'slide',
  index = 0,
  className = '',
  ...rest
}: Props) {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <motion.div
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={REVEAL_VIEWPORT}
      variants={getRevealVariants(animation, reduceMotion)}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
