import { motion } from 'framer-motion';
import { cn } from '@/utils/formatters';
import { AnimatedSectionRule, MotionReveal } from '@/animations/motionPrimitives';
import { EDITORIAL_EASE } from '@/constants/portfolio';

export function SectionHeader({ index, eyebrow, title, description, action, className = '' }) {
  return (
    <MotionReveal className={cn('mb-8 space-y-5 sm:mb-10 sm:space-y-6', className)}>
      <div className="flex flex-col gap-5 sm:gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          {(index || eyebrow) && (
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="flex items-center gap-3"
            >
              {index && (
                <span className="font-mono text-xs font-medium text-lime-accent">
                  {index} /
                </span>
              )}
              {eyebrow && <span className="mono-label">{eyebrow}</span>}
            </motion.div>
          )}
          <div className="overflow-hidden">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EDITORIAL_EASE }}
              className="font-display text-editorial-h2 font-semibold text-bone-100"
            >
              {title}
            </motion.h2>
          </div>
          {description && (
            <p className="text-sm leading-relaxed text-bone-400 sm:text-base">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <AnimatedSectionRule />
    </MotionReveal>
  );
}
