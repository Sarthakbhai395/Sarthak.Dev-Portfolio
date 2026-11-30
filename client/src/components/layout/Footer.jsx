import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowUpRight, Command, Accessibility, Terminal } from 'lucide-react';
import { PUBLIC_NAV_LINKS, IDENTITY_DEFAULTS } from '@/constants/portfolio';
import { setCommandPaletteOpen, setTerminalOpen } from '@/store/slices/uiSlice';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { DevLogo } from '@/components/ui/DevLogo';
import { isSafeHttpUrl } from '@/utils/formatters';

export function Footer() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.portfolio.settings);
  const { reducedMotion, toggleReducedMotion } = useMotionPreference();

  const githubUrl = isSafeHttpUrl(settings?.socialLinks?.github)
    ? settings.socialLinks.github
    : IDENTITY_DEFAULTS.githubUrl;
  const linkedinUrl = isSafeHttpUrl(settings?.socialLinks?.linkedin)
    ? settings.socialLinks.linkedin
    : IDENTITY_DEFAULTS.linkedinUrl;
  const contactEmail = settings?.contactEmail || IDENTITY_DEFAULTS.email;

  return (
    <footer className="mt-20 border-t border-charcoal-700/80 bg-charcoal-900/60">
      <div className="container-editorial py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link to="/" className="inline-block">
              <DevLogo
                subtitle={settings?.professionalTitle || IDENTITY_DEFAULTS.professionalTitle}
              />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-bone-400">
              {settings?.introSummary || IDENTITY_DEFAULTS.summary}
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="mono-label">Directory</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-bone-300 transition-colors hover:text-lime-accent">
                  Home
                </Link>
              </li>
              {PUBLIC_NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-bone-300 transition-colors hover:text-lime-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/admin"
                  className="text-bone-400 transition-colors hover:text-lime-accent"
                >
                  Admin CMS
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <p className="mono-label">Connect &amp; Controls</p>
            <div className="flex flex-wrap gap-2.5 text-sm">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 border border-charcoal-700 bg-charcoal-950 px-3 py-1.5 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 border border-charcoal-700 bg-charcoal-950 px-3 py-1.5 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
              >
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-1 border border-charcoal-700 bg-charcoal-950 px-3 py-1.5 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
              >
                {contactEmail}
              </a>
            </div>

            <div className="flex flex-wrap gap-2 pt-3">
              <button
                type="button"
                onClick={() => dispatch(setCommandPaletteOpen(true))}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-charcoal-700 px-2.5 py-1 font-mono text-[11px] text-bone-400 hover:border-charcoal-500 hover:text-bone-100"
              >
                <Command className="h-3 w-3" /> Command Palette (Ctrl+K)
              </button>
              <button
                type="button"
                onClick={() => dispatch(setTerminalOpen(true))}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-charcoal-700 px-2.5 py-1 font-mono text-[11px] text-bone-400 hover:border-charcoal-500 hover:text-bone-100"
              >
                <Terminal className="h-3 w-3" /> Terminal (Ctrl+`)
              </button>
              <button
                type="button"
                onClick={toggleReducedMotion}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-charcoal-700 px-2.5 py-1 font-mono text-[11px] text-bone-400 hover:border-charcoal-500 hover:text-bone-100"
              >
                <Accessibility className="h-3 w-3" />
                {reducedMotion ? 'Motion: Reduced' : 'Motion: Standard'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 pt-6 text-xs text-bone-500 hairline-t sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings?.fullName || IDENTITY_DEFAULTS.fullName}. Engineered with React, Node.js, Express &amp; MongoDB.
          </p>
          <p className="font-mono text-[11px]">{settings?.location || 'India'}</p>
        </div>
      </div>
    </footer>
  );
}
