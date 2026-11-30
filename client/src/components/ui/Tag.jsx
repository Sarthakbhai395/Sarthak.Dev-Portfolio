import { cn } from '@/utils/formatters';

export function Tag({ children, accent = false, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2px] border px-2.5 py-1 font-mono text-[11px] leading-none tracking-wide',
        accent
          ? 'border-lime-accent/40 bg-lime-accent/10 text-lime-accent'
          : 'border-charcoal-700 bg-charcoal-900 text-bone-200',
        className
      )}
    >
      {children}
    </span>
  );
}

