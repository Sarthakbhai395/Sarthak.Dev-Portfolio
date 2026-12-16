import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowUpRight, Briefcase, FileText, FolderKanban, Home, Mail, Menu, User, X } from 'lucide-react';
import { PUBLIC_NAV_LINKS } from '@/constants/portfolio';
import { setMobileMenuOpen } from '@/store/slices/uiSlice';
import { DevLogo } from '@/components/ui/DevLogo';
import { cn } from '@/utils/formatters';

const NAV_ICONS = {
  '/': Home,
  '/about': User,
  '/projects': FolderKanban,
  '/experience': Briefcase,
  '/resume': FileText,
  '/contact': Mail,
};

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
    <>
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
    </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={() => dispatch(setMobileMenuOpen(false))}
              aria-hidden="true"
              className="fixed inset-0 z-50 bg-charcoal-950/80 backdrop-blur-sm md:hidden"
            />

            <motion.aside
              key="mobile-drawer-panel"
              ref={drawerRef}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 330, damping: 32, mass: 0.85 }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[82vw] flex-col justify-between overflow-y-auto border-r border-charcoal-700 bg-charcoal-900 p-4 shadow-[16px_0_48px_rgba(0,0,0,0.85)] md:hidden"
            >
              {/* Animated left lime rail */}
              <span
                data-drawer-rail
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-lime-accent via-lime-accent/50 to-transparent"
              />

              <div className="space-y-6">
                <div className="flex items-center justify-between px-2 pt-1">
                  <Link
                    to="/"
                    onClick={() => dispatch(setMobileMenuOpen(false))}
                    className="min-w-0 focus-visible:outline-none"
                  >
                    <DevLogo
                      size="sm"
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
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-charcoal-700 bg-charcoal-950 text-bone-300 transition-colors hover:border-lime-accent hover:text-lime-accent"
                  >
                    <X className="h-4 w-4" />
                  </motion.button>
                </div>

                <nav aria-label="Sidebar links">
                  <ul className="space-y-1">
                    {PUBLIC_NAV_LINKS.map((link) => {
                      const Icon = NAV_ICONS[link.to] || ArrowUpRight;
                      return (
                        <li key={link.to} data-drawer-item>
                          <NavLink
                            to={link.to}
                            onClick={() => dispatch(setMobileMenuOpen(false))}
                            className={({ isActive }) =>
                              cn(
                                'flex min-h-[42px] items-center justify-between rounded-[2px] px-3 py-2.5 text-sm transition-colors',
                                isActive
                                  ? 'border-l-2 border-lime-accent bg-lime-accent/15 font-medium text-lime-accent'
                                  : 'text-bone-400 hover:bg-charcoal-850 hover:text-bone-100'
                              )
                            }
                          >
                            <span className="flex items-center gap-3">
                              <Icon className="h-4 w-4 shrink-0" />
                              <span>{link.label}</span>
                            </span>
                            <span className="font-mono text-[11px] opacity-75">{link.index}</span>
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              <div
                data-drawer-footer
                className="mt-6 space-y-3 border-t border-charcoal-700 pt-4"
              >
                <div className="px-2">
                  <p className="truncate text-xs font-medium text-bone-200">
                    {settings?.fullName || 'Sarthak Bhatnagar'}
                  </p>
                  <p className="truncate font-mono text-[11px] text-lime-accent">
                    Full Stack · MERN &amp; MEAN
                  </p>
                </div>

                <Link
                  to="/contact"
                  onClick={() => dispatch(setMobileMenuOpen(false))}
                  className="flex items-center justify-between rounded-[2px] border border-charcoal-700 px-3 py-2 text-xs text-bone-300 transition-colors hover:border-lime-accent hover:text-lime-accent"
                >
                  <span>Get In Touch</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
