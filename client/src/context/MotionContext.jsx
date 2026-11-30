import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { MotionContext } from './motionContextValue';

const STORAGE_KEY = 'sb_motion_preference';

export function MotionProvider({ children }) {
  const [systemPrefersReduced, setSystemPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [userPreference, setUserPreference] = useState(() => {
    if (typeof window === 'undefined') return 'system';
    return window.localStorage.getItem(STORAGE_KEY) || 'system';
  });

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setSystemPrefersReduced(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const reducedMotion =
    userPreference === 'reduce' ? true : userPreference === 'allow' ? false : systemPrefersReduced;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, userPreference);
    }
    const root = document.documentElement;
    if (reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [reducedMotion, userPreference]);

  const toggleReducedMotion = useCallback(() => {
    setUserPreference((prev) => {
      if (prev === 'reduce') return 'allow';
      if (prev === 'allow') return 'reduce';
      return systemPrefersReduced ? 'allow' : 'reduce';
    });
  }, [systemPrefersReduced]);

  const value = useMemo(
    () => ({
      reducedMotion,
      userPreference,
      setUserPreference,
      toggleReducedMotion,
    }),
    [reducedMotion, userPreference, toggleReducedMotion]
  );

  return (
    <MotionContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}
