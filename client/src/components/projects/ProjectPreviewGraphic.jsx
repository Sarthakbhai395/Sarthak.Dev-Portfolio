import { ExternalLink } from 'lucide-react';
import { isSafeHttpUrl } from '@/utils/formatters';

export function ProjectPreviewGraphic({ title, category, liveUrl, index = '01' }) {
  const displayDomain = (() => {
    if (!isSafeHttpUrl(liveUrl)) return category || 'Full Stack System';
    try {
      return new URL(liveUrl).hostname.replace(/^www\./, '');
    } catch {
      return category || 'Web Platform';
    }
  })();

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-charcoal-900 p-5 select-none">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 220"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id={`grid-${index}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#242933" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="220" fill={`url(#grid-${index})`} />
        <line x1="0" y1="180" x2="400" y2="40" stroke="#353C4A" strokeWidth="1" />
        <circle cx="320" cy="70" r="3" fill="#C8FF29" />
      </svg>

      <div className="relative flex items-center justify-between font-mono text-[11px] text-bone-400">
        <span className="text-lime-accent">{index} / LIVE DEPLOYMENT</span>
        <ExternalLink className="h-3.5 w-3.5 text-bone-500" />
      </div>

      <div className="relative space-y-1.5 pt-8">
        <p className="font-mono text-xs uppercase tracking-widest text-bone-400">{category || 'Web Application'}</p>
        <p className="font-display text-lg font-semibold text-bone-100">{title}</p>
        <p className="font-mono text-xs text-lime-accent/90">{displayDomain}</p>
      </div>
    </div>
  );
}

