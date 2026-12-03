import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Mail,
  Search,
  Settings,
  Sparkles,
  User,
  Briefcase,
  Terminal,
  X,
} from 'lucide-react';
import { setCommandPaletteOpen, setTerminalOpen, pushToast } from '@/store/slices/uiSlice';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export function CommandPalette() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.ui.commandPaletteOpen);
  const { projects, settings } = useSelector((state) => state.portfolio);
  const { reducedMotion, toggleReducedMotion } = useMotionPreference();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch(setCommandPaletteOpen(!isOpen));
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        dispatch(setCommandPaletteOpen(false));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const items = useMemo(() => {
    const closeAndRun = (fn) => () => {
      dispatch(setCommandPaletteOpen(false));
      fn();
    };

    const navItems = [
      { id: 'nav-home', group: 'Navigation', label: 'Home', hint: '/', icon: Home, action: closeAndRun(() => navigate('/')) },
      { id: 'nav-projects', group: 'Navigation', label: 'Projects & Case Studies', hint: '/projects', icon: FolderGit2, action: closeAndRun(() => navigate('/projects')) },
      { id: 'nav-about', group: 'Navigation', label: 'About Me', hint: '/about', icon: User, action: closeAndRun(() => navigate('/about')) },
      { id: 'nav-experience', group: 'Navigation', label: 'Work Experience & Skills', hint: '/experience', icon: Briefcase, action: closeAndRun(() => navigate('/experience')) },
      { id: 'nav-resume', group: 'Navigation', label: 'Resume Preview & PDF', hint: '/resume', icon: FileText, action: closeAndRun(() => navigate('/resume')) },
      { id: 'nav-contact', group: 'Navigation', label: 'Contact & Inquiry', hint: '/contact', icon: Mail, action: closeAndRun(() => navigate('/contact')) },
      { id: 'nav-admin', group: 'System', label: 'Admin CMS Dashboard', hint: '/admin', icon: Settings, action: closeAndRun(() => navigate('/admin')) },
    ];

    const projectItems = (projects || []).map((project) => ({
      id: `project-${project.slug}`,
      group: 'Case Studies',
      label: project.title,
      hint: project.category || 'Project',
      icon: ArrowUpRight,
      action: closeAndRun(() => navigate(`/projects/${project.slug}`)),
    }));

    const quickActions = [
      {
        id: 'action-terminal',
        group: 'Tools',
        label: 'Open Developer Terminal',
        hint: 'Ctrl+`',
        icon: Terminal,
        action: closeAndRun(() => dispatch(setTerminalOpen(true))),
      },
      {
        id: 'action-motion',
        group: 'Preferences',
        label: reducedMotion ? 'Enable Standard Motion' : 'Enable Reduced Motion',
        hint: reducedMotion ? 'Currently reduced' : 'Accessibility',
        icon: Sparkles,
        action: closeAndRun(() => {
          toggleReducedMotion();
          dispatch(
            pushToast({
              variant: 'info',
              title: 'Motion preference updated',
              message: reducedMotion ? 'Animations enabled.' : 'Reduced motion mode enabled.',
            })
          );
        }),
      },
      ...(settings?.contactEmail
        ? [
            {
              id: 'action-copy-email',
              group: 'Actions',
              label: `Copy Email (${settings.contactEmail})`,
              hint: 'Clipboard',
              icon: Copy,
              action: closeAndRun(async () => {
                try {
                  await navigator.clipboard.writeText(settings.contactEmail);
                  dispatch(
                    pushToast({
                      variant: 'success',
                      title: 'Email copied',
                      message: settings.contactEmail,
                    })
                  );
                } catch {
                  dispatch(
                    pushToast({
                      variant: 'error',
                      title: 'Copy unavailable',
                      message: settings.contactEmail,
                    })
                  );
                }
              }),
            },
          ]
        : []),
    ];

    const all = [...navItems, ...projectItems, ...quickActions];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [dispatch, navigate, projects, query, reducedMotion, settings?.contactEmail, toggleReducedMotion]);

  useEffect(() => {
    if (selectedIndex >= items.length) {
      setSelectedIndex(0);
    }
  }, [items.length, selectedIndex]);

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[selectedIndex]) {
      e.preventDefault();
      items[selectedIndex].action();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-charcoal-950/80 px-4 pt-12 backdrop-blur-sm sm:pt-20"
          onClick={() => dispatch(setCommandPaletteOpen(false))}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl overflow-hidden rounded-[2px] border border-charcoal-600 bg-charcoal-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 hairline-b">
              <Search className="h-4 w-4 text-bone-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to page, project case study, or action..."
                className="w-full bg-transparent text-sm text-bone-100 placeholder:text-bone-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => dispatch(setCommandPaletteOpen(false))}
                aria-label="Close command palette"
                className="rounded-[2px] p-1 text-bone-400 hover:bg-charcoal-800 hover:text-bone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[min(20rem,55vh)] overflow-y-auto py-2">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-bone-400">
                  No matching routes, projects, or actions found.
                </p>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.action}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                        isSelected
                          ? 'bg-charcoal-800 text-lime-accent'
                          : 'text-bone-200 hover:bg-charcoal-850'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-bone-500">{item.hint}</span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between bg-charcoal-950/60 px-4 py-2 font-mono text-[11px] text-bone-500 hairline-t">
              <span>↑↓ Navigate · ↵ Select</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

