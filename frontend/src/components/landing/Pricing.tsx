import { motion } from 'framer-motion'
import { CheckIcon } from '@heroicons/react/24/solid'
import type { PricingPlan } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import FloatingCard from './FloatingCard'
import ScrollReveal from './ScrollReveal'

interface Props {
  plans: PricingPlan[]
}

export default function Pricing({ plans }: Props) {
  const theme = usePageTheme()
  const reduceMotion = usePrefersReducedMotion()
  if (plans.length === 0) return null

  return (
    <section id="pricing" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal animation="slide" className="section-title mb-16 text-center">
          <h2>Pricing</h2>
        </ScrollReveal>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, i) => (
            <FloatingCard
              key={plan.plan}
              index={i}
              reveal={plan.highlighted ? 'scale' : 'slide'}
              className="glass-card relative p-8"
              style={{
                background: plan.highlighted ? theme.cardHover : theme.cardBg,
                borderColor: plan.highlighted ? theme.primaryColor : theme.glassBorder,
                borderWidth: plan.highlighted ? 2 : 1,
                boxShadow: plan.highlighted ? `0 20px 50px ${theme.shadowColor}` : undefined,
              }}
            >
              {plan.highlighted && (
                <span
                  className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-semibold text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  Popular
                </span>
              )}
              <h3 className="text-lg font-semibold">{plan.plan}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
              </div>
              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm" style={{ color: theme.mutedColor }}>
                    <CheckIcon className="h-4 w-4 shrink-0" style={{ color: theme.accentColor }} />
                    {f}
                  </li>
                ))}
              </ul>
              <motion.button
                type="button"
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="mt-8 w-full rounded-2xl py-3.5 text-sm font-semibold transition-all duration-300"
                style={
                  plan.highlighted
                    ? { backgroundColor: theme.primaryColor, color: '#fff', boxShadow: `0 8px 24px ${theme.shadowColor}` }
                    : { border: `1px solid ${theme.glassBorder}`, color: theme.textColor }
                }
              >
                Choose {plan.plan}
              </motion.button>
            </FloatingCard>
          ))}
        </div>
      </div>
    </section>
  )
}
