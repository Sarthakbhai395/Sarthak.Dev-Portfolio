import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgress } from './ScrollProgress';
import { CustomCursor } from './CustomCursor';
import { CommandPalette } from './CommandPalette';
import { DeveloperTerminal } from './DeveloperTerminal';
import { usePortfolioBootstrap } from '@/hooks/usePortfolioBootstrap';

export function PublicLayout() {
  const location = useLocation();
  usePortfolioBootstrap();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-charcoal-950 text-bone-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-lime-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-charcoal-950"
      >
        Skip to main content
      </a>

      <ScrollProgress />
      <CustomCursor />
      <CommandPalette />
      <DeveloperTerminal />
      <Navbar />

      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

