import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

export function revealOnScroll(container, selector = '[data-reveal]', reducedMotion = false) {
  if (!container || reducedMotion) return () => {};
  ensureGsapRegistered();

  const ctx = gsap.context(() => {
    const items = gsap.utils.toArray(selector);
    items.forEach((item, idx) => {
      gsap.fromTo(
        item,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          delay: Math.min(idx * 0.04, 0.2),
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: item,
            start: 'top 88%',
            once: true,
          },
        }
      );
    });
  }, container);

  return () => ctx.revert();
}

