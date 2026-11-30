import { motion } from 'framer-motion';
import hackerLogo from '@/assets/hacker-logo.png';
import { cn } from '@/utils/formatters';

export function DevLogo({
  size = 'md',
  showWordmark = true,
  subtitle = 'Full Stack // MERN',
  highlight = false,
  className = '',
}) {
  const boxSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';

  return (
    <span className={cn('group inline-flex items-center gap-3 select-none', className)}>
      <motion.span
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-charcoal-600 bg-[#0E1318] p-0.5 transition-colors group-hover:border-lime-accent',
          boxSize
        )}
      >
        <img
          src={hackerLogo}
          alt="Sarthak Bhatnagar developer logo"
          className="h-full w-full object-contain"
        />
      </motion.span>

      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span className="flex items-center gap-0.5 font-display tracking-tight">
            <span
              className={cn(
                highlight ? 'text-base font-bold text-bone-50' : 'text-sm font-semibold text-bone-100'
              )}
            >
              sarthak
            </span>
            <span
              className={cn(
                'font-mono font-bold text-lime-accent',
                highlight ? 'text-sm' : 'text-xs'
              )}
            >
              .dev
            </span>
          </span>
          {subtitle && (
            <span
              className={cn(
                'font-mono uppercase tracking-[0.16em]',
                highlight
                  ? 'mt-0.5 text-[11px] font-semibold text-lime-accent'
                  : 'text-[10px] text-bone-500'
              )}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
