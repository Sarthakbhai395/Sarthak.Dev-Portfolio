import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Settings,
  Shield,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { logoutAdmin } from '@/store/slices/authSlice';
import { cn } from '@/utils/formatters';
import { DevLogo } from '@/components/ui/DevLogo';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Experience', to: '/admin/experience', icon: Briefcase },
  { label: 'Skills', to: '/admin/skills', icon: Layers },
  { label: 'Services', to: '/admin/services', icon: Wrench },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Messages', to: '/admin/messages', icon: Mail },
  { label: 'Resume PDF', to: '/admin/resume', icon: FileText },
  { label: 'Media Library', to: '/admin/media', icon: ImageIcon },
  { label: 'SEO Metadata', to: '/admin/seo', icon: Globe },
  { label: 'Site Settings', to: '/admin/settings', icon: Settings },
  { label: 'Admin Profile', to: '/admin/profile', icon: UserCheck },
  { label: 'Security', to: '/admin/security', icon: Shield },
];

export function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobileDrawerRef = useRef(null);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', handleEsc);

    let ctx;
    if (
      mobileDrawerRef.current &&
      typeof window !== 'undefined' &&
      !navigator.userAgent.includes('jsdom')
    ) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-admin-rail]',
          { scaleY: 0 },
          { scaleY: 1, duration: 0.5, ease: 'expo.out', transformOrigin: 'top center' }
        );
        gsap.fromTo(
          '[data-admin-nav-item]',
          { x: -20, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.36,
            stagger: 0.03,
            delay: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }, mobileDrawerRef);
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
      if (ctx) ctx.revert();
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await dispatch(logoutAdmin());
    navigate('/admin/login', { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-3 pt-2">
          <Link to="/admin">
            <DevLogo size="sm" subtitle="Admin CMS" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="text-bone-400 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin sidebar navigation" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                data-admin-nav-item
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-[2px] px-3 py-2.5 text-sm transition-colors',
                    isActive
                      ? 'bg-lime-accent/15 text-lime-accent font-medium border-l-2 border-lime-accent'
                      : 'text-bone-400 hover:bg-charcoal-850 hover:text-bone-100'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-charcoal-700 pt-4">
        <div className="px-3">
          <p className="truncate text-xs font-medium text-bone-200">{user?.name}</p>
          <p className="truncate font-mono text-[11px] text-bone-500">{user?.email}</p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-between rounded-[2px] border border-charcoal-700 px-3 py-2 text-xs text-bone-300 hover:border-charcoal-500 hover:text-bone-100"
        >
          <span>Public Portfolio</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-[2px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300 hover:bg-red-500/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-charcoal-950 text-bone-100">
      <aside className="hidden w-64 shrink-0 border-r border-charcoal-700 bg-charcoal-900/70 p-4 lg:block">
        {navContent}
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="admin-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-50 bg-charcoal-950/80 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              key="admin-drawer-panel"
              ref={mobileDrawerRef}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 330, damping: 32, mass: 0.85 }}
              aria-label="Admin mobile sidebar"
              className="fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r border-charcoal-700 bg-charcoal-900 p-4 shadow-[16px_0_48px_rgba(0,0,0,0.85)] lg:hidden"
            >
              <span
                data-admin-rail
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-lime-accent via-lime-accent/50 to-transparent"
              />
              {navContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-2 border-b border-charcoal-700 bg-charcoal-950/90 px-4 sm:px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="shrink-0 rounded-[2px] border border-charcoal-700 p-1.5 text-bone-200 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="truncate font-mono text-xs uppercase tracking-widest text-bone-400">
              Admin Control Center
            </span>
          </div>
          <span className="hidden shrink-0 font-mono text-[11px] text-lime-accent sm:inline">Protected Session</span>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

