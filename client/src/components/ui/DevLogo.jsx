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
  const boxSize = size === 'sm' ? 'h-9 w-9' : 'h-9 w-9 sm:h-10 sm:w-10';

  return (
    <span className={cn('group inline-flex min-w-0 items-center gap-2.5 select-none sm:gap-3', className)}>
      <motion.span
        whileHover={{ scale: 1.06, rotate: -2 }}
        whileTap={{ scale: 0.95 }}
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
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="flex items-center gap-0.5 font-display tracking-tight">
            <span
              className={cn(
                highlight ? 'text-sm font-bold text-bone-50 sm:text-base' : 'text-sm font-semibold text-bone-100'
              )}
            >
              sarthak
            </span>
            <span
              className={cn(
                'font-mono font-bold text-lime-accent',
                highlight ? 'text-xs sm:text-sm' : 'text-xs'
              )}
            >
              .dev
            </span>
          </span>
          {subtitle && (
            <span
              className={cn(
                'truncate font-mono uppercase tracking-[0.12em] sm:tracking-[0.16em]',
                highlight
                  ? 'mt-0.5 text-[10px] font-semibold text-lime-accent sm:text-[11px]'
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
