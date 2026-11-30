import { useContext } from 'react';
import { MotionContext } from '@/context/motionContextValue';

export function useMotionPreference() {
  return useContext(MotionContext);
}
