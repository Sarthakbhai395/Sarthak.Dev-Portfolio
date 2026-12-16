import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { PUBLIC_NAV_LINKS } from '@/constants/portfolio';
import { setMobileMenuOpen } from '@/store/slices/uiSlice';
import { DevLogo } from '@/components/ui/DevLogo';
import { cn } from '@/utils/formatters';

export function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const mobileOpen = useSelector((state) => state.ui.mobileMenuOpen);
  const settings = useSelector((state) => state.portfolio.settings);
  const drawerRef = useRef(null);

  useEffect(() => {
    dispatch(setMobileMenuOpen(false));
  }, [dispatch, location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e) => {
      if (e.key === 'Escape') dispatch(setMobileMenuOpen(false));
    };
    window.addEventListener('keydown', handleEsc);

    let ctx;
    if (
      drawerRef.current &&
      typeof window !== 'undefined' &&
      !navigator.userAgent.includes('jsdom')
    ) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-drawer-rail]',
          { scaleY: 0 },
          { scaleY: 1, duration: 0.55, ease: 'expo.out', transformOrigin: 'top center' }
        );
        gsap.fromTo(
          '[data-drawer-item]',
          { x: -24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.055,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
        gsap.fromTo(
          '[data-drawer-footer]',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, delay: 0.25, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }, drawerRef);
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
      if (ctx) ctx.revert();
    };
  }, [dispatch, mobileOpen]);

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-charcoal-700/80 bg-charcoal-950/90 backdrop-blur-md"
    >
      <div className="container-editorial flex h-16 items-center justify-between gap-3 sm:gap-4">
        <Link
          to="/"
          className="min-w-0 focus-visible:outline-none"
          aria-label="Sarthak Bhatnagar home"
        >
          <DevLogo
            subtitle={settings?.fullName || 'Sarthak Bhatnagar'}
            highlight
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 md:flex lg:gap-7"
        >
          {PUBLIC_NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-1.5 whitespace-nowrap py-2 font-sans text-[13px] transition-colors lg:text-sm',
                  isActive
                    ? 'text-lime-accent font-semibold'
                    : 'text-bone-100 font-medium hover:text-lime-accent'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'font-mono text-[11px] font-semibold transition-colors',
                      isActive
                        ? 'text-lime-accent'
                        : 'text-lime-accent/80 group-hover:text-lime-accent'
                    )}
                  >
                    {link.index}
                  </span>
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 -bottom-px h-[2px] bg-lime-accent"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => dispatch(setMobileMenuOpen(!mobileOpen))}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-charcoal-700 bg-charcoal-900 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
              onClick={() => dispatch(setMobileMenuOpen(false))}
              aria-hidden="true"
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm md:hidden"
            />

            <motion.aside
              key="mobile-drawer-panel"
              ref={drawerRef}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-[82%] max-w-[320px] flex-col justify-between overflow-y-auto border-r border-lime-accent/25 bg-[#090c08]/95 p-5 shadow-[16px_0_48px_rgba(0,0,0,0.85)] backdrop-blur-xl md:hidden"
            >
              {/* Animated left lime rail */}
              <span
                data-drawer-rail
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-lime-accent via-lime-accent/50 to-transparent"
              />

              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-charcoal-800 pb-4">
                  <Link
                    to="/"
                    onClick={() => dispatch(setMobileMenuOpen(false))}
                    className="min-w-0 focus-visible:outline-none"
                  >
                    <DevLogo
                      subtitle={settings?.fullName || 'Sarthak Bhatnagar'}
                      highlight
                    />
                  </Link>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ rotate: 90 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    onClick={() => dispatch(setMobileMenuOpen(false))}
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-charcoal-700 bg-charcoal-900 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
                  >
                    <X className="h-4 w-4" />
                  </motion.button>
                </div>

                <nav aria-label="Sidebar links">
                  <ul className="space-y-1.5">
                    {PUBLIC_NAV_LINKS.map((link) => (
                      <li key={link.to} data-drawer-item>
                        <NavLink
                          to={link.to}
                          onClick={() => dispatch(setMobileMenuOpen(false))}
                          className={({ isActive }) =>
                            cn(
                              'group flex min-h-[46px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                              isActive
                                ? 'border-lime-accent/45 bg-lime-accent/12 text-lime-accent font-semibold shadow-[0_0_20px_rgba(213,244,91,0.08)]'
                                : 'border-transparent bg-transparent text-bone-100 hover:border-charcoal-700 hover:bg-charcoal-900/80 hover:text-lime-accent'
                            )
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span className="flex items-center gap-3">
                                <span
                                  className={cn(
                                    'font-mono text-[11px]',
                                    isActive ? 'text-lime-accent' : 'text-lime-accent/70'
                                  )}
                                >
                                  {link.index}
                                </span>
                                <span>{link.label}</span>
                              </span>
                              <ArrowUpRight
                                className={cn(
                                  'h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                                  isActive ? 'text-lime-accent' : 'text-bone-500 group-hover:text-lime-accent'
                                )}
                              />
                            </>
                          )}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>

              <div
                data-drawer-footer
                className="mt-6 space-y-3 border-t border-charcoal-800 pt-4"
              >
                <div className="flex items-center gap-2 rounded-xl border border-lime-accent/25 bg-lime-accent/[0.06] px-3 py-2">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-lime-accent" />
                  <span className="truncate font-mono text-[11px] text-bone-200">
                    Full Stack Developer · MERN &amp; MEAN
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-bone-500">
                  Tap outside or press ESC to close
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
