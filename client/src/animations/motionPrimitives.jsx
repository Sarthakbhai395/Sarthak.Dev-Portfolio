import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { EDITORIAL_EASE } from '@/constants/portfolio';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export function MotionReveal({
  children,
  delay = 0,
  y = 22,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.58, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
  stagger = 0.07,
  delayChildren = 0.04,
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.04 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.975 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.52, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SpotlightCard({ children, className = '', hoverY = -4 }) {
  const { reducedMotion } = useMotionPreference();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const glowBg = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(213, 244, 91, 0.11), transparent 72%)`;

  const handlePointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handlePointerLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={reducedMotion ? undefined : { y: hoverY }}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      className={`group/spotlight relative ${className}`}
    >
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
          style={{ background: glowBg }}
        />
      )}
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-lime-accent to-transparent transition-transform duration-500 ease-out group-hover/spotlight:scale-x-100"
        />
      )}
      {children}
    </motion.div>
  );
}

export function InteractiveCard({ children, className = '' }) {
  return <SpotlightCard className={className}>{children}</SpotlightCard>;
}

export function AnimatedSectionRule({ className = '' }) {
  const { reducedMotion } = useMotionPreference();

  return (
    <div className={`relative h-px w-full overflow-hidden ${className}`} aria-hidden="true">
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
        className="h-full w-full origin-left bg-gradient-to-r from-lime-accent/80 via-charcoal-600 to-transparent"
      />
      {!reducedMotion && (
        <motion.div
          initial={{ x: '-20%', opacity: 0 }}
          whileInView={{ x: '110%', opacity: [0, 1, 1, 0] }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.3, delay: 0.15, ease: EDITORIAL_EASE }}
          className="absolute top-0 h-full w-24 bg-gradient-to-r from-transparent via-lime-accent to-transparent"
        />
      )}
    </div>
  );
}

export function AmbientHeroField() {
  const { reducedMotion } = useMotionPreference();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Subtle architectural coordinate grid */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(41, 47, 49, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(41, 47, 49, 0.55) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, #000 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 70% at 50% 35%, #000 30%, transparent 100%)',
        }}
      />

      {/* Primary ambient lime orb */}
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                x: [0, 32, -18, 0],
                y: [0, -24, 18, 0],
                scale: [1, 1.08, 0.96, 1],
                opacity: [0.16, 0.24, 0.14, 0.16],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-24 right-[8%] h-72 w-72 rounded-full bg-lime-accent/20 blur-[96px] sm:h-96 sm:w-96"
      />

      {/* Secondary cool slate depth orb */}
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                x: [0, -28, 20, 0],
                y: [0, 26, -16, 0],
                scale: [1, 0.94, 1.06, 1],
                opacity: [0.22, 0.34, 0.2, 0.22],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-24 left-[4%] h-72 w-72 rounded-full bg-emerald-400/10 blur-[100px] sm:h-96 sm:w-96"
      />

      {/* Subtle scanning laser pulse */}
      {!reducedMotion && (
        <motion.div
          animate={{ y: ['-10%', '115%'] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-lime-accent/25 to-transparent"
        />
      )}
    </div>
  );
}

export function FloatingPortraitFrame({ children, className = '' }) {
  const { reducedMotion } = useMotionPreference();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateY = useSpring(rawX, { stiffness: 220, damping: 22 });
  const rotateX = useSpring(rawY, { stiffness: 220, damping: 22 });

  const handlePointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(px * 9);
    rawY.set(-py * 9);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        reducedMotion
          ? undefined
          : {
              perspective: 900,
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }
      }
      whileHover={reducedMotion ? undefined : { scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`group/portrait relative ${className}`}
    >
      {/* Pulsing editorial glow behind portrait */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : {
                opacity: [0.35, 0.65, 0.35],
                scale: [0.98, 1.03, 0.98],
              }
        }
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-2 -z-10 rounded-[4px] bg-gradient-to-br from-lime-accent/25 via-transparent to-emerald-400/15 blur-xl"
      />

      {/* Corner viewfinder brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-1.5 -top-1.5 z-20 h-4 w-4 border-l-2 border-t-2 border-lime-accent transition-transform duration-300 group-hover/portrait:-translate-x-0.5 group-hover/portrait:-translate-y-0.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1.5 -top-1.5 z-20 h-4 w-4 border-r-2 border-t-2 border-lime-accent transition-transform duration-300 group-hover/portrait:translate-x-0.5 group-hover/portrait:-translate-y-0.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-20 h-4 w-4 border-b-2 border-l-2 border-lime-accent transition-transform duration-300 group-hover/portrait:-translate-x-0.5 group-hover/portrait:translate-y-0.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 -right-1.5 z-20 h-4 w-4 border-b-2 border-r-2 border-lime-accent transition-transform duration-300 group-hover/portrait:translate-x-0.5 group-hover/portrait:translate-y-0.5"
      />

      <div className="editorial-surface relative overflow-hidden border-charcoal-600/90 shadow-2xl">
        {children}

        {/* Diagonal periodic shimmer sweep */}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ x: ['-140%', '220%'] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              repeatDelay: 4.5,
              ease: EDITORIAL_EASE,
            }}
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
        )}
      </div>
    </motion.div>
  );
}

export function AnimatedTimelineRail() {
  const { reducedMotion } = useMotionPreference();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-6 left-4 top-6 hidden w-px overflow-hidden sm:block lg:left-6"
    >
      <motion.div
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
        className="h-full w-full origin-top bg-gradient-to-b from-lime-accent via-charcoal-600 to-charcoal-800"
      />
      {!reducedMotion && (
        <motion.div
          animate={{ y: ['-15%', '115%'] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-x-0 top-0 h-20 w-full bg-gradient-to-b from-transparent via-lime-accent to-transparent"
        />
      )}
    </div>
  );
}

export function TimelinePulseNode({ indexLabel }) {
  const { reducedMotion } = useMotionPreference();

  return (
    <div className="relative z-10 hidden shrink-0 items-center justify-center sm:flex">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-lime-accent/60 bg-charcoal-950 font-mono text-[10px] font-semibold text-lime-accent shadow-[0_0_16px_rgba(213,244,91,0.18)]">
        {indexLabel}
        {!reducedMotion && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.55, 1], opacity: [0.55, 0, 0.55] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border border-lime-accent/60"
          />
        )}
      </div>
    </div>
  );
}
