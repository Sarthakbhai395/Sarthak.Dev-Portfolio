import { cn } from '@/utils/formatters';

export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-[2px] bg-charcoal-850 border border-charcoal-700/50', className)}
    />
  );
}

export function SectionSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4 py-8" aria-busy="true" aria-label="Loading section content">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-10 w-80 max-w-full" />
      <div className="grid gap-5 pt-4 md:grid-cols-3">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-52 w-full" />
        ))}
      </div>
    </div>
  );
}

