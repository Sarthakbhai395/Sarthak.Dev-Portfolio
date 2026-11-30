import { cn } from '@/utils/formatters';
import { AnimatedSectionRule, MotionReveal } from '@/animations/motionPrimitives';

export function SectionHeader({ index, eyebrow, title, description, action, className = '' }) {
  return (
    <MotionReveal className={cn('mb-10 space-y-6', className)}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          {(index || eyebrow) && (
            <div className="flex items-center gap-3">
              {index && (
                <span className="font-mono text-xs font-medium text-lime-accent">
                  {index} /
                </span>
              )}
              {eyebrow && <span className="mono-label">{eyebrow}</span>}
            </div>
          )}
          <h2 className="font-display text-editorial-h2 font-semibold text-bone-100">{title}</h2>
          {description && <p className="text-base leading-relaxed text-bone-400">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <AnimatedSectionRule />
    </MotionReveal>
  );
}
