import { createContext } from 'react';

export const MotionContext = createContext({
  reducedMotion: false,
  userPreference: 'system',
  setUserPreference: () => {},
  toggleReducedMotion: () => {},
});

