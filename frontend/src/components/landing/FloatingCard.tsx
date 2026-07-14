import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import ScrollReveal from './ScrollReveal'
import type { RevealAnimation } from '../../utils/animations'

interface Props extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode
  index?: number
  reveal?: RevealAnimation
  className?: string
}

export default function FloatingCard({
  children,
  index = 0,
  reveal = 'scale',
  className = '',
  style,
  ...rest
}: Props) {
  const reduceMotion = usePrefersReducedMotion()
  const floatDuration = 4.5 + (index % 3) * 0.6
  const floatDelay = index * 0.15

  return (
    <ScrollReveal animation={reveal} index={index} className={className}>
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                y: [0, -10, 0],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                duration: floatDuration,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: floatDelay,
              }
        }
        whileHover={reduceMotion ? undefined : { y: -12, scale: 1.02 }}
        style={style}
        {...rest}
      >
        {children}
      </motion.div>
    </ScrollReveal>
  )
}
