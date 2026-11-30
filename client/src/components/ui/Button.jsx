import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/formatters';

const VARIANTS = {
  primary:
    'bg-lime-accent text-charcoal-950 font-semibold border border-lime-accent hover:bg-lime-hover hover:border-lime-hover active:translate-y-px',
  secondary:
    'bg-charcoal-900 text-bone-100 border border-charcoal-600 hover:border-lime-accent hover:text-lime-accent',
  ghost:
    'bg-transparent text-bone-200 border border-transparent hover:bg-charcoal-850 hover:text-bone-50',
  danger:
    'bg-red-500/15 text-red-300 border border-red-500/40 hover:bg-red-500/25 hover:text-red-200',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-xs tracking-wide',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-sm tracking-wide',
};

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    to,
    href,
    className = '',
    children,
    disabled = false,
    type = 'button',
    ...rest
  },
  ref
) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-[2px] font-sans transition-colors duration-200 disabled:opacity-45 disabled:pointer-events-none select-none cursor-pointer',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button ref={ref} type={type} disabled={disabled} className={classes} {...rest}>
      {children}
    </button>
  );
});

