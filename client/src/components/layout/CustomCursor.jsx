import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export function CustomCursor() {
  const isFinePointer = useMediaQuery('(pointer: fine) and (hover: hover)');
  const { reducedMotion } = useMotionPreference();
  const cursorRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);

  const enabled = isFinePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) return undefined;

    let frameId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const handleMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) setVisible(true);

      const target = e.target;
      const interactive = target?.closest?.('a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]');
      setActive(Boolean(interactive));
    };

    const handleLeave = () => setVisible(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.28;
      currentY += (targetY - currentY) * 0.28;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${active ? 1.55 : 1})`;
      }
      frameId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(frameId);
    };
  }, [enabled, visible, active]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[60] h-5 w-5 rounded-full border transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${
        active
          ? 'border-lime-accent bg-lime-accent/15'
          : 'border-bone-100/50 bg-transparent'
      }`}
    />
  );
}

