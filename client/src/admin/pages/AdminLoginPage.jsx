import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, Terminal } from 'lucide-react';
import { DevLogo } from '@/components/ui/DevLogo';
import { clearAuthError, fetchCurrentUser, loginAdmin } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { SeoHead } from '@/components/seo/SeoHead';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const SILK_EASE = [0.16, 1, 0.3, 1];

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { reducedMotion } = useMotionPreference();
  const { user, checked, status, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const destination = location.state?.from?.pathname || '/admin';

  useEffect(() => {
    if (!checked && status !== 'loading') {
      dispatch(fetchCurrentUser());
    }
  }, [checked, dispatch, status]);

  useEffect(() => {
    if (user) {
      navigate(destination, { replace: true });
    }
  }, [destination, navigate, user]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginAdmin({ email: email.trim(), password }));
    if (loginAdmin.fulfilled.match(res)) {
      navigate(destination, { replace: true });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-charcoal-950 px-4 py-10 text-bone-100 sm:px-6 sm:py-12">
      <SeoHead title="Admin Sign In" noIndex />

      {/* Cyber coordinate grid + ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden select-none"
      >
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(213, 244, 91, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(213, 244, 91, 0.14) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse 75% 75% at 50% 45%, #000 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 75% at 50% 45%, #000 35%, transparent 100%)',
          }}
        />
        <div className="absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-accent/10 blur-[110px]" />
        {!reducedMotion && (
          <motion.div
            animate={{ y: ['-15%', '115%'] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-lime-accent/35 to-transparent"
          />
        )}
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: SILK_EASE }}
        className="relative z-10 mx-auto w-full max-w-lg space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-bone-400 transition-colors hover:text-lime-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Portfolio
          </Link>
          <span className="inline-flex items-center gap-1.5 text-lime-accent">
            <span className="relative flex h-2 w-2">
              {!reducedMotion && (
                <motion.span
                  animate={{ scale: [1, 1.9, 1], opacity: [0.75, 0, 0.75] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-lime-accent"
                />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-accent" />
            </span>
            SECURE_SHELL // READY
          </span>
        </div>

        {/* Terminal Auth Shell Container */}
        <div className="relative overflow-hidden rounded-[2px] border border-charcoal-600 bg-charcoal-900/95 shadow-[0_24px_70px_rgba(0,0,0,0.7)] backdrop-blur-md">
          {/* Top corner crosshair brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 h-3.5 w-3.5 border-l-2 border-t-2 border-lime-accent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-20 h-3.5 w-3.5 border-r-2 border-t-2 border-lime-accent"
          />

          {/* Terminal Chrome Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal-700 bg-charcoal-950/95 px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-lime-accent/90" />
              </span>
              <span className="truncate font-mono text-[11px] text-bone-300">
                root@sarthak.dev :: ~/admin/auth
              </span>
            </div>
            <span className="rounded-[2px] border border-lime-accent/35 bg-lime-accent/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-lime-accent">
              AUTH_GATE
            </span>
          </div>

          <div className="space-y-6 p-5 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <DevLogo size="md" subtitle="ADMIN CONTROL NODE" highlight />
                <ShieldCheck className="hidden h-5 w-5 shrink-0 text-lime-accent/80 sm:block" />
              </div>

              <div className="space-y-1.5 border-l-2 border-lime-accent/70 pl-3.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
                  &gt; INIT_SESSION --MODE=DIRECT_CREDENTIALS
                </p>
                <h1 className="font-display text-2xl font-semibold text-bone-50">
                  Admin CMS Sign In
                </h1>
                <p className="text-xs leading-relaxed text-bone-400 sm:text-sm">
                  Direct encrypted credential authentication only. Third-party OAuth providers are
                  disabled.
                </p>
              </div>

              {/* Cyber Telemetry Strip */}
              <div className="grid grid-cols-3 gap-2 rounded-[2px] border border-charcoal-700/80 bg-charcoal-950/90 p-2.5 font-mono text-[10px] text-bone-400">
                <div className="truncate">
                  <span className="block text-bone-500">PROTOCOL</span>
                  <span className="text-lime-accent">JWT + CSRF</span>
                </div>
                <div className="truncate border-x border-charcoal-800 px-2">
                  <span className="block text-bone-500">OAUTH_3P</span>
                  <span className="text-bone-200">DISABLED</span>
                </div>
                <div className="truncate pl-1">
                  <span className="block text-bone-500">GUARD</span>
                  <span className="text-lime-accent">RATE_LIMIT</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="flex items-center justify-between font-mono text-xs text-bone-300"
                >
                  <span>Admin Email</span>
                  <span className="text-[10px] text-lime-accent/75">USER_ID</span>
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-lime-accent"
                  >
                    $&gt;
                  </span>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sarthakbhatnagar2005@gmail.com"
                    className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 pl-9 pr-3.5 font-mono text-sm text-bone-100 placeholder:text-bone-500 transition-colors focus:border-lime-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="flex items-center justify-between font-mono text-xs text-bone-300"
                >
                  <span>Password</span>
                  <span className="text-[10px] text-lime-accent/75">SECRET_KEY</span>
                </label>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-lime-accent"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 pl-9 pr-11 font-mono text-sm text-bone-100 placeholder:text-bone-500 transition-colors focus:border-lime-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide secret key' : 'Reveal secret key'}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-bone-400 transition-colors hover:bg-charcoal-850 hover:text-lime-accent"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="rounded-[2px] border border-red-500/45 bg-red-500/10 px-3.5 py-2.5 font-mono text-xs text-red-300"
                >
                  [ACCESS_DENIED] {error}
                </motion.div>
              )}

              <motion.div
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={reducedMotion ? undefined : { scale: 0.99 }}
              >
                <Button
                  type="submit"
                  variant="primary"
                  className="min-h-[46px] w-full font-mono text-xs font-bold uppercase tracking-wider"
                  disabled={status === 'loading'}
                >
                  <Terminal className="h-4 w-4" />
                  {status === 'loading' ? 'Authenticating Session...' : 'Sign In to Dashboard'}
                </Button>
              </motion.div>
            </form>

            <div className="space-y-1.5 border-t border-charcoal-700 pt-4 font-mono text-[11px] text-bone-500">
              <p>&gt; Root accounts provisioned securely via database seed only.</p>
              <p>&gt; HTTP-only session cookies + double-submit CSRF active.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
