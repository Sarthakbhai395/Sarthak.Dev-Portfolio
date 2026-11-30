import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="container-editorial flex min-h-[65vh] flex-col items-start justify-center gap-6 py-20">
      <SeoHead title="404 — Page Not Found" noIndex />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent">
        ERROR // 404
      </span>
      <h1 className="font-display text-editorial-h1 font-semibold text-bone-50">
        Route not found.
      </h1>
      <p className="max-w-md text-base text-bone-400">
        The requested URL does not match any active page or published case study.
      </p>
      <div className="flex gap-3">
        <Button to="/" variant="primary">
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Button>
        <Link
          to="/projects"
          className="inline-flex h-11 items-center rounded-[2px] border border-charcoal-600 px-5 text-sm text-bone-200 hover:border-lime-accent hover:text-lime-accent"
        >
          Browse Projects
        </Link>
      </div>
    </div>
  );
}

