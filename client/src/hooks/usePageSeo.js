import { useEffect, useState } from 'react';
import { portfolioApi } from '@/services/portfolioApi';

export function usePageSeo(pageKey, fallback = {}) {
  const [seo, setSeo] = useState(fallback);

  useEffect(() => {
    let active = true;
    portfolioApi
      .getSeo(pageKey)
      .then((data) => {
        if (active && data) {
          setSeo((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {
        // Keep fallback metadata when route SEO doc isn't set
      });
    return () => {
      active = false;
    };
  }, [pageKey]);

  return seo;
}

