import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { resolveAssetUrl } from '@/utils/formatters';

export function ImageLightbox({ images = [], activeIndex, onClose, onChangeIndex }) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && images[activeIndex];

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length);
      else if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, images.length, isOpen, onChangeIndex, onClose]);

  if (!isOpen) return null;
  const current = images[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Project screenshot viewer"
      className="fixed inset-0 z-[75] flex flex-col items-center justify-center bg-charcoal-950/95 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-5xl flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-sm text-bone-300">
          <span className="font-mono text-xs">
            {activeIndex + 1} / {images.length} — {current.caption || current.alt || 'Screenshot'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="rounded-[2px] border border-charcoal-600 p-2 text-bone-200 hover:border-lime-accent hover:text-lime-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative flex items-center justify-center overflow-hidden border border-charcoal-700 bg-charcoal-900">
          <img
            src={resolveAssetUrl(current.url)}
            alt={current.alt || 'Project screenshot'}
            className="max-h-[75vh] w-auto object-contain"
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous screenshot"
                onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
                className="absolute left-3 rounded-[2px] border border-charcoal-600 bg-charcoal-950/80 p-2.5 text-bone-100 hover:border-lime-accent hover:text-lime-accent"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next screenshot"
                onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
                className="absolute right-3 rounded-[2px] border border-charcoal-600 bg-charcoal-950/80 p-2.5 text-bone-100 hover:border-lime-accent hover:text-lime-accent"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

