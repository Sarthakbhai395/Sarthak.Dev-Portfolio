import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { ArrowLeft } from 'lucide-react';
import { DevLogo } from '@/components/ui/DevLogo';
import {
  clearAuthError,
  fetchCurrentUser,
  loginAdmin,
  loginAdminWithGoogle,
} from '@/store/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { SeoHead } from '@/components/seo/SeoHead';

function GoogleSignInBox({ onCredential, onError }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) {
    return (
      <div className="rounded-[2px] border border-charcoal-700 bg-charcoal-950 p-3.5 text-xs text-bone-400">
        <p className="font-mono text-[11px] uppercase tracking-wider text-bone-300">
          Google OAuth Sign-In
        </p>
        <p className="mt-1">
          Configure <code className="text-lime-accent">VITE_GOOGLE_CLIENT_ID</code> and{' '}
          <code className="text-lime-accent">GOOGLE_CLIENT_ID</code> to enable Google Identity
          Services sign-in for the allowlisted administrator email.
        </p>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            if (credentialResponse?.credential) {
              onCredential(credentialResponse.credential);
            } else {
              onError();
            }
          }}
          onError={onError}
          theme="filled_black"
          size="large"
          text="signin_with"
          shape="rectangular"
        />
      </div>
    </GoogleOAuthProvider>
  );
}

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, checked, status, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const destination = location.state?.from?.pathname || '/admin';

  useEffect(() => {
    if (!checked) {
      dispatch(fetchCurrentUser());
    }
  }, [checked, dispatch]);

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
    setLocalError('');
    const res = await dispatch(loginAdmin({ email: email.trim(), password }));
    if (loginAdmin.fulfilled.match(res)) {
      navigate(destination, { replace: true });
    }
  };

  const handleGoogleCredential = async (credential) => {
    setLocalError('');
    const res = await dispatch(loginAdminWithGoogle(credential));
    if (loginAdminWithGoogle.fulfilled.match(res)) {
      navigate(destination, { replace: true });
    }
  };

  const displayError = localError || error;

  return (
    <div className="flex min-h-screen flex-col justify-center bg-charcoal-950 px-4 py-12 text-bone-100">
      <SeoHead title="Admin Sign In" noIndex />
      <div className="mx-auto w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-bone-400 hover:text-lime-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Portfolio
        </Link>

        <div className="editorial-surface space-y-6 p-8">
          <div className="space-y-3">
            <DevLogo size="md" subtitle="Restricted Admin Portal" />
            <h1 className="font-display text-2xl font-semibold text-bone-50">
              Admin CMS Sign In
            </h1>
            <p className="text-sm text-bone-400">
              Sign in with your administrator email &amp; password or verified Google account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block font-mono text-xs text-bone-300">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarthakbhatnagar2005@gmail.com"
                className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3.5 text-sm text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block font-mono text-xs text-bone-300">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3.5 text-sm text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
              />
            </div>

            {displayError && (
              <div
                role="alert"
                className="rounded-[2px] border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
              >
                {displayError}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Signing In...' : 'Sign In to Dashboard'}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-charcoal-700" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-charcoal-900 px-3 font-mono text-[10px] uppercase tracking-widest text-bone-500">
                Or Continue With
              </span>
            </div>
          </div>

          <GoogleSignInBox
            onCredential={handleGoogleCredential}
            onError={() =>
              setLocalError('Google sign-in popup was dismissed or failed verification.')
            }
          />

          <p className="border-t border-charcoal-700 pt-4 font-mono text-[11px] text-bone-500">
            Accounts are provisioned via secure seed script only. Public registration is disabled.
          </p>
        </div>
      </div>
    </div>
  );
}
