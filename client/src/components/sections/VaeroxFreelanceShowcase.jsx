import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Crown,
  Scissors,
  Sparkles,
} from 'lucide-react';
import { EDITORIAL_EASE } from '@/constants/portfolio';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const VAEROX_URL = 'https://vaerox-dmzp.vercel.app/';

const HERO_SLIDES = [
  {
    id: 'suiting',
    index: '01',
    badge: 'VÆROX Bespoke Tailoring',
    headline: 'The Art of Power Suiting',
    subtitle: 'Handcrafted precision formal wear for discerning gentlemen & women.',
    cta: 'Shop Formal Wear',
    image: '/projects/vaerox-banner-suiting.jpg',
    alt: 'VÆROX bespoke midnight navy power suiting banner',
    thumbLabel: 'Power Suiting',
  },
  {
    id: 'atelier',
    index: '02',
    badge: 'Handmade Haute Couture',
    headline: '80+ Hours of Artisan Stitch',
    subtitle:
      'Master-measured and hand-cut from premier Italian Loro Piana wools & silks.',
    cta: 'Book Bespoke Fitting',
    image: '/projects/vaerox-banner-atelier.jpg',
    alt: 'VÆROX master tailor hand-cutting Italian wool fabric banner',
    thumbLabel: 'Couture Atelier',
  },
  {
    id: 'evening',
    index: '03',
    badge: "Women's Evening Atelier",
    headline: 'Sculpted For Distinction',
    subtitle:
      'Exclusive custom-fit evening silhouettes engineered for private luxury clientele.',
    cta: 'Explore Evening Atelier',
    image: '/projects/vaerox-banner-evening.jpg',
    alt: "VÆROX women's evening couture gown and gold-trimmed blazer banner",
    thumbLabel: 'Evening Atelier',
  },
];

const CRAFT_PILLARS = [
  {
    icon: Scissors,
    metric: '100%',
    label: 'Bespoke Fit',
    detail: 'Master-measured custom silhouette',
  },
  {
    icon: Sparkles,
    metric: '80+ hrs',
    label: 'Hand Stitching',
    detail: 'Artisan atelier finishing',
  },
  {
    icon: Award,
    metric: 'Loro Piana',
    label: 'Italian Wools & Silks',
    detail: 'Premier heritage fabrics',
  },
  {
    icon: Crown,
    metric: 'Private',
    label: 'Executive Personas',
    detail: 'Built exclusively for luxury clientele',
  },
];

const MARQUEE_ITEMS = [
  'VÆROX Luxury Clothing',
  "Men's Formal Collection",
  "Women's Evening Atelier",
  'Bespoke Custom Tailoring',
  '100% Handmade Couture',
  'Razorpay · UPI · Visa · Mastercard · Amex',
  '© 2026 VÆROX Private Atelier',
];

const PHONE_VIEWS = [
  {
    id: 'hero',
    label: 'Hero & Couture',
    src: '/projects/vaerox-mobile-preview.jpg',
    alt: 'Actual VÆROX live mobile storefront hero and bespoke couture section',
  },
  {
    id: 'footer',
    label: 'Atelier & Footer',
    src: '/projects/vaerox-mobile-footer.jpg',
    alt: 'Actual VÆROX live mobile atelier request bar and footer section',
  },
];

const GOLD_DUST_MOTES = [
  { left: '10%', top: '22%', size: 2.5, delay: 0, dur: 5.8 },
  { left: '26%', top: '68%', size: 2, delay: 1.1, dur: 6.6 },
  { left: '44%', top: '32%', size: 3, delay: 0.6, dur: 5.4 },
  { left: '62%', top: '58%', size: 2, delay: 2.0, dur: 7.1 },
  { left: '78%', top: '24%', size: 2.5, delay: 1.5, dur: 6.2 },
  { left: '89%', top: '64%', size: 2, delay: 0.3, dur: 5.9 },
];

function VaeroxCrest({ reducedMotion }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-9 w-9 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vaeroxGoldStroke" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DC9A" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9B7526" />
        </linearGradient>
      </defs>
      <motion.circle
        cx="24"
        cy="24"
        r="21"
        stroke="url(#vaeroxGoldStroke)"
        strokeWidth="1.2"
        initial={reducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EDITORIAL_EASE }}
      />
      <motion.polygon
        points="24,6 40,24 24,42 8,24"
        stroke="url(#vaeroxGoldStroke)"
        strokeWidth="1.1"
        strokeOpacity="0.85"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.25, delay: 0.15, ease: EDITORIAL_EASE }}
      />
      <motion.path
        d="M15.5 16.5 L24 33 L32.5 16.5 M19.5 23.5 H28.5"
        stroke="url(#vaeroxGoldStroke)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay: 0.3, ease: EDITORIAL_EASE }}
      />
      <circle cx="24" cy="13" r="1.4" fill="#F5DC9A" />
    </svg>
  );
}

function VaeroxPhonePreview({ reducedMotion }) {
  const [phoneView, setPhoneView] = useState('hero');
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateY = useSpring(rawX, { stiffness: 200, damping: 20 });
  const rotateX = useSpring(rawY, { stiffness: 200, damping: 20 });

  const activePhone = PHONE_VIEWS.find((v) => v.id === phoneView) || PHONE_VIEWS[0];

  const handlePointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(px * 14);
    rawY.set(-py * 12);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]/90">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
        <span>Live Build Snapshot</span>
      </div>

      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          reducedMotion
            ? undefined
            : { perspective: 1000, rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative"
      >
        {/* Warm gold ambient halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.6rem] bg-[radial-gradient(circle,rgba(212,175,55,0.22)_0%,transparent_70%)] blur-xl"
        />

        {/* Obsidian & brushed gold phone bezel */}
        <div className="relative w-[208px] overflow-hidden rounded-[2rem] border border-[#D4AF37]/45 bg-[#090806] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.75)] ring-1 ring-white/5 sm:w-[228px]">
          {/* Top speaker notch */}
          <div className="mx-auto mb-1.5 flex h-3 w-16 items-center justify-center rounded-full bg-black/90 ring-1 ring-[#D4AF37]/20">
            <span className="h-1 w-6 rounded-full bg-[#2B261B]" />
          </div>

          {/* Crisp screen matching uploaded 219px native width */}
          <div className="relative aspect-[219/510] w-full overflow-hidden rounded-[1.4rem] bg-black ring-1 ring-white/10">
            <AnimatePresence mode="wait">
              <motion.img
                key={activePhone.id}
                src={activePhone.src}
                alt={activePhone.alt}
                initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 1.03 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                className="h-full w-full object-cover object-top"
                loading="lazy"
              />
            </AnimatePresence>

            {/* Diagonal glass shimmer */}
            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-150%', '220%'] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  repeatDelay: 4.4,
                  ease: EDITORIAL_EASE,
                }}
                className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#F5DC9A]/15 to-transparent"
              />
            )}
          </div>
        </div>
      </motion.div>

      {/* Interactive view switcher */}
      <div className="inline-flex items-center rounded-full border border-[#D4AF37]/25 bg-[#0D0B08] p-1">
        {PHONE_VIEWS.map((view) => {
          const isActive = view.id === phoneView;
          return (
            <button
              key={view.id}
              type="button"
              onClick={() => setPhoneView(view.id)}
              className={`relative rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                isActive ? 'text-[#0B0906]' : 'text-[#CFC6B2] hover:text-[#F5DC9A]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="vaeroxPhoneTab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#F3D999] via-[#D4AF37] to-[#B68D2E]"
                />
              )}
              <span className="relative z-10 font-semibold">{view.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function VaeroxFreelanceShowcase() {
  const { reducedMotion } = useMotionPreference();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const cardMouseX = useMotionValue(-400);
  const cardMouseY = useMotionValue(-400);
  const goldSpotlight = useMotionTemplate`radial-gradient(520px circle at ${cardMouseX}px ${cardMouseY}px, rgba(212, 175, 55, 0.11), transparent 72%)`;

  const bannerX = useMotionValue(0);
  const bannerY = useMotionValue(0);
  const smoothBannerX = useSpring(bannerX, { stiffness: 120, damping: 24 });
  const smoothBannerY = useSpring(bannerY, { stiffness: 120, damping: 24 });

  const activeSlide = HERO_SLIDES[activeIndex];

  useEffect(() => {
    if (reducedMotion || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleCardPointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    cardMouseX.set(e.clientX - rect.left);
    cardMouseY.set(e.clientY - rect.top);
  };

  const handleCardPointerLeave = () => {
    cardMouseX.set(-400);
    cardMouseY.set(-400);
  };

  const handleBannerPointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    bannerX.set(nx * -12);
    bannerY.set(ny * -8);
  };

  const handleBannerPointerLeave = () => {
    bannerX.set(0);
    bannerY.set(0);
    setIsPaused(false);
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
      onPointerMove={handleCardPointerMove}
      onPointerLeave={handleCardPointerLeave}
      className="group/vaerox relative mt-10 overflow-hidden border border-[#D4AF37]/35 bg-[#070605] shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:mt-14"
    >
      {/* Interactive gold pointer spotlight */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover/vaerox:opacity-100"
          style={{ background: goldSpotlight }}
        />
      )}

      {/* Animated top metallic gold hairline rule */}
      <div className="relative h-[2px] w-full overflow-hidden bg-[#2A2212]" aria-hidden="true">
        <div className="h-full w-full bg-gradient-to-r from-[#5D471B] via-[#D4AF37] to-[#5D471B] opacity-75" />
        {!reducedMotion && (
          <motion.div
            animate={{ x: ['-30%', '130%'] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-y-0 w-40 bg-gradient-to-r from-transparent via-[#FFF0C2] to-transparent"
          />
        )}
      </div>

      {/* Subtle ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D4AF37]/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#B68D2E]/10 blur-[100px]"
      />

      {/* Corner tailoring brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 z-20 h-4 w-4 border-l border-t border-[#D4AF37]/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 z-20 h-4 w-4 border-r border-t border-[#D4AF37]/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-11 left-3 z-20 h-4 w-4 border-b border-l border-[#D4AF37]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-11 right-3 z-20 h-4 w-4 border-b border-r border-[#D4AF37]/40"
      />

      {/* Main Content */}
      <div className="relative z-20 space-y-6 p-5 sm:space-y-8 sm:p-8 lg:p-10">
        {/* Header Bar */}
        <div className="flex flex-col gap-5 border-b border-[#D4AF37]/20 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-full border border-[#D4AF37]/30 bg-[#120F0A] p-2 shadow-[0_0_24px_rgba(212,175,55,0.18)]">
              <VaeroxCrest reducedMotion={reducedMotion} />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#F5DC9A]">
                  <Crown className="h-3 w-3 text-[#D4AF37]" />
                  Freelance Work
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8BEAA]">
                  <span className="relative flex h-2 w-2">
                    {!reducedMotion && (
                      <motion.span
                        animate={{ scale: [1, 1.9, 1], opacity: [0.8, 0, 0.8] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-0 rounded-full bg-lime-accent"
                      />
                    )}
                    <span className="relative h-2 w-2 rounded-full bg-lime-accent" />
                  </span>
                  Live · 2026
                </span>
              </div>

              <h3 className="bg-gradient-to-r from-[#FAF1D6] via-[#E5C158] to-[#C89D3C] bg-clip-text font-display text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
                VÆROX Luxury Clothing
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-[#C9C1B0]">
                Ultra-luxury custom-fit stitched couture &amp; bespoke formal wear atelier engineered
                exclusively for discerning high-end clientele.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
            <span className="hidden rounded-full border border-white/10 bg-[#110F0C] px-3 py-1.5 font-mono text-[11px] text-[#C9C1B0] sm:inline-flex">
              vaerox-dmzp.vercel.app
            </span>

            <a
              href={VAEROX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta relative inline-flex min-h-[44px] w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#F3D999] via-[#D4AF37] to-[#B68D2E] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#0A0806] shadow-[0_8px_28px_rgba(212,175,55,0.28)] transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] sm:w-auto"
            >
              {!reducedMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{ x: ['-160%', '220%'] }}
                  transition={{
                    duration: 1.9,
                    repeat: Infinity,
                    repeatDelay: 3.2,
                    ease: EDITORIAL_EASE,
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              )}
              <span className="relative z-10">Visit Live Site</span>
              <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Main Showcase Stage: Animated Banners + 3D Actual Screenshot Phone */}
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-8 lg:grid-cols-12">
          {/* Left 8 cols: Animated Widescreen Banner Stage */}
          <div className="min-w-0 space-y-3.5 sm:space-y-4 lg:col-span-8">
            <div
              onMouseEnter={() => setIsPaused(true)}
              onPointerMove={handleBannerPointerMove}
              onPointerLeave={handleBannerPointerLeave}
              className="relative aspect-[4/3] min-h-[270px] w-full overflow-hidden rounded-sm border border-[#D4AF37]/30 bg-[#0D0B08] shadow-[0_18px_50px_rgba(0,0,0,0.65)] sm:aspect-[16/9] sm:min-h-0"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                  className="absolute inset-0"
                >
                  <motion.div
                    style={reducedMotion ? undefined : { x: smoothBannerX, y: smoothBannerY }}
                    className="absolute -inset-4"
                  >
                    <motion.img
                      src={activeSlide.image}
                      alt={activeSlide.alt}
                      initial={reducedMotion ? false : { scale: 1.09 }}
                      animate={reducedMotion ? { scale: 1 } : { scale: 1.01 }}
                      transition={{ duration: 5.8, ease: 'easeOut' }}
                      className="h-full w-full object-cover object-center"
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Editorial gold-obsidian lighting overlays */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070605] via-[#070605]/40 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070605]/85 via-[#070605]/25 to-transparent"
              />

              {/* Animated silk golden thread SVG sweep */}
              {!reducedMotion && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 800 450"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
                >
                  <defs>
                    <linearGradient id="silkGoldThread" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                      <stop offset="50%" stopColor="#F5DC9A" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d="M -20 350 C 180 260, 320 410, 560 220 S 760 110, 840 160"
                    stroke="url(#silkGoldThread)"
                    strokeWidth="1.2"
                    fill="none"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: [0, 1, 1], pathOffset: [0, 0, 1], opacity: [0, 0.75, 0] }}
                    transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </svg>
              )}

              {/* Floating gold ambient dust motes */}
              {!reducedMotion &&
                GOLD_DUST_MOTES.map((mote, i) => (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    style={{
                      left: mote.left,
                      top: mote.top,
                      width: mote.size,
                      height: mote.size,
                    }}
                    animate={{
                      y: [0, -18, 0],
                      opacity: [0.15, 0.75, 0.15],
                      scale: [0.8, 1.35, 0.8],
                    }}
                    transition={{
                      duration: mote.dur,
                      delay: mote.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute rounded-full bg-[#F5DC9A] shadow-[0_0_8px_rgba(245,220,154,0.9)]"
                  />
                ))}

              {/* Top Banner Slide Index & Live Atelier Label */}
              <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2 sm:inset-x-6 sm:top-5">
                <span className="inline-flex max-w-[72%] items-center gap-1.5 truncate rounded-full border border-[#D4AF37]/40 bg-black/55 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#F5DC9A] backdrop-blur-sm sm:max-w-none sm:gap-2 sm:px-3 sm:text-[10px] sm:tracking-[0.2em]">
                  <Sparkles className="h-3 w-3 shrink-0 text-[#D4AF37]" />
                  <span className="truncate">{activeSlide.badge}</span>
                </span>

                <span className="shrink-0 rounded-full border border-white/15 bg-black/60 px-2 py-1 font-mono text-[10px] tracking-widest text-[#F5DC9A] backdrop-blur-sm sm:px-2.5 sm:text-[11px]">
                  {activeSlide.index} / 03
                </span>
              </div>

              {/* Carousel Prev / Next Arrows */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous VÆROX banner"
                className="absolute left-2.5 top-[38%] z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/60 text-[#F5DC9A] backdrop-blur-sm transition-all hover:scale-105 hover:border-[#F5DC9A] hover:bg-black/85 sm:left-4 sm:top-1/2 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next VÆROX banner"
                className="absolute right-2.5 top-[38%] z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/60 text-[#F5DC9A] backdrop-blur-sm transition-all hover:scale-105 hover:border-[#F5DC9A] hover:bg-black/85 sm:right-4 sm:top-1/2 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Animated Slide Copy Overlay */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                    className="max-w-lg space-y-1.5 sm:space-y-2.5"
                  >
                    <h4 className="bg-gradient-to-r from-[#FFF7DF] via-[#E5C158] to-[#D4AF37] bg-clip-text font-display text-lg font-bold uppercase leading-tight tracking-tight text-transparent sm:text-3xl">
                      {activeSlide.headline}
                    </h4>
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-[#E3DAC6] sm:line-clamp-none sm:text-sm">
                      {activeSlide.subtitle}
                    </p>
                    <div className="pt-1.5">
                      <a
                        href={VAEROX_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D999] to-[#C89D3C] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0B0906] transition-transform duration-300 hover:scale-105"
                      >
                        <span>{activeSlide.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Auto-advance Progress Bar */}
                <div className="mt-5 flex items-center gap-2">
                  {HERO_SLIDES.map((slide, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show ${slide.thumbLabel} banner`}
                        className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
                      >
                        {isCurrent && (
                          <motion.span
                            key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                            initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={
                              reducedMotion || isPaused
                                ? { duration: 0.25 }
                                : { duration: 5.2, ease: 'linear' }
                            }
                            className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-[#F5DC9A] to-[#D4AF37]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Interactive 3-Banner Thumbnail Selector Strip */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative overflow-hidden border text-left transition-all duration-300 ${
                      isActive
                        ? 'border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.2)]'
                        : 'border-white/10 opacity-70 hover:border-[#D4AF37]/50 hover:opacity-100'
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                      <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between sm:inset-x-2.5 sm:bottom-2">
                        <span className="truncate font-mono text-[9px] font-medium uppercase tracking-wider text-[#F5DC9A] sm:text-[10px]">
                          {slide.thumbLabel}
                        </span>
                        <span className="hidden font-mono text-[10px] text-[#D4AF37]/80 sm:inline">
                          {slide.index}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 4 cols: 3D Tilt Live Mobile Build Preview */}
          <div className="flex justify-center lg:col-span-4">
            <VaeroxPhonePreview reducedMotion={reducedMotion} />
          </div>
        </div>

        {/* Brand Craftsmanship Pillar Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CRAFT_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.label}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.48,
                  delay: idx * 0.06,
                  ease: EDITORIAL_EASE,
                }}
                whileHover={reducedMotion ? undefined : { y: -3 }}
                className="group relative overflow-hidden border border-[#D4AF37]/20 bg-[#0D0B08]/90 p-4 transition-colors duration-300 hover:border-[#D4AF37]/55"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left scale-x-0 bg-gradient-to-r from-[#F5DC9A] via-[#D4AF37] to-transparent transition-transform duration-300 group-hover:scale-x-100"
                />
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#17130C] text-[#D4AF37] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-display text-base font-bold text-[#F5DC9A]">
                      {pillar.metric}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-bone-100">
                      {pillar.label}
                    </p>
                    <p className="text-xs text-[#9E9582]">{pillar.detail}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Luxury Atelier Marquee Ribbon */}
      <div className="relative z-20 overflow-hidden border-t border-[#D4AF37]/25 bg-[#0A0805] py-2.5">
        <motion.div
          animate={reducedMotion ? undefined : { x: ['0%', '-50%'] }}
          transition={
            reducedMotion
              ? undefined
              : { duration: 30, repeat: Infinity, ease: 'linear' }
          }
          className="flex w-max items-center gap-8 whitespace-nowrap"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-8 font-mono text-[10px] uppercase tracking-[0.22em] text-[#D9C48E]"
            >
              <span>{item}</span>
              <span className="h-1 w-1 rotate-45 bg-[#D4AF37]" aria-hidden="true" />
            </span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
