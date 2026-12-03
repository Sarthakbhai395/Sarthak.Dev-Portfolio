import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { PUBLIC_NAV_LINKS } from '@/constants/portfolio';
import { setMobileMenuOpen } from '@/store/slices/uiSlice';
import { DevLogo } from '@/components/ui/DevLogo';
import { cn } from '@/utils/formatters';

export function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const mobileOpen = useSelector((state) => state.ui.mobileMenuOpen);
  const settings = useSelector((state) => state.portfolio.settings);

  useEffect(() => {
    dispatch(setMobileMenuOpen(false));
  }, [dispatch, location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') dispatch(setMobileMenuOpen(false));
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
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
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-charcoal-700 bg-charcoal-950/95 px-4 backdrop-blur-md sm:px-6 md:hidden"
          >
            <ul className="space-y-1 py-4">
              {PUBLIC_NAV_LINKS.map((link, idx) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.04 * idx }}
                >
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-[44px] items-center justify-between border-b border-charcoal-850 px-1 py-2.5 text-base font-medium transition-colors',
                        isActive ? 'text-lime-accent font-semibold' : 'text-bone-100 hover:text-lime-accent'
                      )
                    }
                  >
                    <span>{link.label}</span>
                    <span className="font-mono text-xs text-lime-accent/80">{link.index}</span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
