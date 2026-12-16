import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { clearAuthError, fetchCurrentUser, loginAdmin } from '@/store/slices/authSlice';
import { SeoHead } from '@/components/seo/SeoHead';

const ROBOT_IMAGE_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/3fd6651e-dc6b-4339-a93a-fb627c0109e0.png';

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, checked, status, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const destination = location.state?.from?.pathname || '/admin';
  const isSubmitting = status === 'loading';
  const canSubmit = Boolean(email.trim() && password) && !isSubmitting;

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
    <div className="v3d-auth-shell grid min-h-screen grid-cols-1 bg-[#090909] text-white md:grid-cols-2">
      <SeoHead title="Admin Sign In" noIndex />

      <style>{`
        .v3d-auth-shell {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        @keyframes v3dRise {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes v3dSceneFade {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes v3dPop {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          70% {
            opacity: 1;
            transform: scale(1.03);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .v3d-rise-1 {
          animation: v3dRise 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both;
        }
        .v3d-rise-2 {
          animation: v3dRise 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
        }
        .v3d-rise-3 {
          animation: v3dRise 0.75s cubic-bezier(0.16, 1, 0.3, 1) 0.35s both;
        }
        .v3d-headline-in {
          animation: v3dRise 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.25s both;
        }
        .v3d-pop-in {
          animation: v3dPop 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.75s both;
        }
        .v3d-scene-in {
          animation: v3dSceneFade 1.15s cubic-bezier(0.16, 1, 0.3, 1) 0.45s both;
        }
        @media (prefers-reduced-motion: reduce) {
          .v3d-rise-1,
          .v3d-rise-2,
          .v3d-rise-3,
          .v3d-headline-in,
          .v3d-pop-in,
          .v3d-scene-in {
            animation: none !important;
          }
        }
      `}</style>

      {/* Left: Near-Black Auth Panel (#090909) */}
      <main className="flex min-h-screen flex-col justify-between bg-[#090909] px-6 py-7 sm:px-10 md:px-12 lg:px-16">
        {/* Header */}
        <header className="v3d-rise-1 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="v3dFlame" x1="6" y1="3" x2="26" y2="29" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F29AD9" />
                  <stop offset="50%" stopColor="#E98AE0" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
              <path
                d="M17.4 3.2C17.4 3.2 22.8 8.4 22.8 14.1C22.8 16.5 21.8 18.4 20.5 19.7C21.2 18.2 21.1 16.2 19.8 14.8C19.8 14.8 19.5 17.6 17.1 19.3C14.7 21 13.7 23.2 14.5 25.4C11.3 24.1 9.2 21.1 9.2 17.4C9.2 12.6 13.1 8.5 17.4 3.2Z"
                fill="url(#v3dFlame)"
              />
              <path
                d="M16.2 15.2C18.7 17.4 20.6 20.4 19.7 24.2C19.1 26.7 17.1 28.4 14.9 28.8C18.9 28.9 23.2 25.9 23.2 21C23.2 17.6 20.4 14.7 16.2 15.2Z"
                fill="url(#v3dFlame)"
                opacity="0.7"
              />
            </svg>
            <span className="text-[19px] tracking-tight text-white">
              <strong className="font-semibold">Sarthak</strong>
              <span className="font-light text-white/80">CMS</span>
            </span>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0d0d0f] px-3 py-1.5 text-xs font-normal text-white/75 transition-colors hover:border-[#E98AE0]/50 hover:text-[#F29AD9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Portfolio</span>
          </Link>
        </header>

        {/* Form Container */}
        <div className="mx-auto my-auto w-full max-w-[390px] py-10">
          <div className="v3d-rise-2 mb-7 space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#E98AE0]">
              Welcome!
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[27px]">
              Admin CMS Sign In
            </h1>
            <p className="text-sm font-normal text-white/55">
              Sign in with your administrator email and password to access the Sarthak.Dev CMS.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="v3d-rise-3 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#F29AD9]/35 bg-[#E98AE0]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#F8C4EA]"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[13px] font-medium text-white/85"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sarthak.dev"
                className="h-11 w-full rounded-lg border border-white/10 bg-[#080808] px-3.5 text-sm text-white placeholder:text-white/30 transition-all focus:border-[#E98AE0] focus:outline-none focus:ring-2 focus:ring-[#E98AE0]/25"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-password"
                  className="block text-[13px] font-medium text-white/85"
                >
                  Password
                </label>
                <span className="text-xs font-normal text-[#F29AD9] underline underline-offset-4 opacity-90">
                  Authorized admins only
                </span>
              </div>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-11 w-full rounded-lg border border-white/10 bg-[#080808] pl-3.5 pr-11 text-sm text-white placeholder:text-white/30 transition-all focus:border-[#E98AE0] focus:outline-none focus:ring-2 focus:ring-[#E98AE0]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide secret key' : 'Reveal secret key'}
                  className="absolute inset-y-0 right-1 flex w-9 items-center justify-center rounded-md text-white/45 transition-colors hover:text-[#F29AD9]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`mt-2 flex h-11 w-full items-center justify-center rounded-lg border text-sm font-medium transition-all duration-200 ${
                canSubmit
                  ? 'border-[#E98AE0]/60 bg-gradient-to-r from-[#E98AE0] via-[#D977D8] to-[#9E6BF5] text-[#090909] font-semibold shadow-[0_8px_28px_rgba(233,138,224,0.28)] hover:brightness-105 active:scale-[0.99]'
                  : 'border-white/10 bg-[#141416] text-white/55 hover:border-white/20 hover:text-white/80'
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="v3d-rise-3 mt-6 text-center text-xs text-white/45">
            Protected CMS session ·{' '}
            <Link to="/contact" className="font-medium text-[#F29AD9] underline underline-offset-4 hover:text-white">
              Return to site
            </Link>
          </p>
        </div>

        {/* Footer */}
        <footer className="v3d-rise-1 flex items-center justify-between text-[11px] text-white/35">
          <span>Sarthak.Dev Portfolio CMS</span>
          <span>HTTPS · JWT + CSRF</span>
        </footer>
      </main>

      {/* Right: Black-to-Deep-Violet Showcase (Hidden on Phone) */}
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden md:flex md:flex-col md:justify-between"
        style={{
          background:
            'linear-gradient(180deg, #050507 0%, #0d0618 45%, #230d3e 78%, #3a1163 100%)',
        }}
      >
        {/* Top Glowing Headline + Pill */}
        <div className="relative z-10 px-10 pt-12 lg:px-14 lg:pt-14">
          <h2 className="v3d-headline-in max-w-md text-[28px] font-medium leading-[1.2] tracking-tight text-white lg:text-[31px]">
            Full Stack CMS.{' '}
            <span className="block bg-gradient-to-r from-[#F29AD9] via-[#E98AE0] to-[#C084FC] bg-clip-text text-transparent">
              engineered for control.
            </span>
          </h2>

          <div className="v3d-pop-in mt-5 inline-flex items-center gap-2.5">
            <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
              <path d="M1 1L9 6L1 11V1Z" fill="#E98AE0" />
            </svg>
            <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#E98AE0] to-[#9E6BF5] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#090909] shadow-[0_6px_24px_rgba(233,138,224,0.35)]">
              Admin Workspace
            </span>
          </div>
        </div>

        {/* Showcase SVG Scene */}
        <div className="v3d-scene-in relative flex flex-1 items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 421 1200"
            className="h-full w-full max-h-[760px]"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="floorGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E98AE0" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#9333EA" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#3a1163" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="pedestalBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#121218" />
                <stop offset="35%" stopColor="#272734" />
                <stop offset="65%" stopColor="#181822" />
                <stop offset="100%" stopColor="#0b0b10" />
              </linearGradient>
              <linearGradient id="pedestalRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6D28D9" />
                <stop offset="50%" stopColor="#E98AE0" />
                <stop offset="100%" stopColor="#6D28D9" />
              </linearGradient>
              <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#E98AE0" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#F29AD9" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#E98AE0" stopOpacity="0.25" />
              </linearGradient>
              <filter id="pinkGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Giant ghosted "3D" outline behind */}
            <text
              x="210.5"
              y="430"
              textAnchor="middle"
              fontSize="210"
              fontWeight="700"
              fill="none"
              stroke="rgba(233, 138, 224, 0.08)"
              strokeWidth="2"
              letterSpacing="-8"
            >
              3D
            </text>

            {/* Soft magenta floor glow */}
            <ellipse cx="216.5" cy="560" rx="180" ry="48" fill="url(#floorGlow)" />

            {/* Back half of the pink orbit ellipse (drawn first) */}
            <path
              d="M 86.5 462 A 130 28 0 0 1 346.5 462"
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth="1.6"
              opacity="0.55"
            />

            {/* Dark chrome cylindrical pedestal with magenta rim light */}
            <path
              d="M 152.5 468 L 152.5 524 C 152.5 538 280.5 538 280.5 524 L 280.5 468 Z"
              fill="url(#pedestalBody)"
            />
            <ellipse
              cx="216.5"
              cy="468"
              rx="64"
              ry="14"
              fill="#191923"
              stroke="url(#pedestalRim)"
              strokeWidth="2"
            />

            {/* Iridescent Toy Robot: 96 wide, bottom-anchored at y=470, centred at x=216.5 */}
            <image
              href={ROBOT_IMAGE_URL}
              x="168.5"
              y="342"
              width="96"
              height="128"
              preserveAspectRatio="xMidYMax meet"
            />

            {/* Front half of the pink orbit ellipse (drawn after robot & pedestal) */}
            <path
              d="M 346.5 462 A 130 28 0 0 1 86.5 462"
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth="2"
              filter="url(#pinkGlow)"
            />

            {/* Glowing pink dot on the front orbit */}
            <circle cx="288" cy="485" r="5" fill="#F29AD9" filter="url(#pinkGlow)" />
            <circle cx="288" cy="485" r="2.2" fill="#FFFFFF" />
          </svg>
        </div>
      </aside>
    </div>
  );
}
