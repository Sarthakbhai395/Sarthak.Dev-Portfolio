import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import { setTerminalOpen } from '@/store/slices/uiSlice';
import { IDENTITY_DEFAULTS } from '@/constants/portfolio';

export function DeveloperTerminal() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.ui.terminalOpen);
  const { settings, projects, experience, skills } = useSelector((state) => state.portfolio);

  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    {
      id: 'init',
      type: 'output',
      text: 'Sarthak Bhatnagar Portfolio Shell — Type "help" for safe commands.',
    },
  ]);
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histCursor, setHistCursor] = useState(-1);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        dispatch(setTerminalOpen(!isOpen));
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        dispatch(setTerminalOpen(false));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const appendLine = (type, text) => {
    setHistory((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, type, text }]);
  };

  const executeCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    appendLine('command', `$ ${trimmed}`);
    setCmdHistory((prev) => [trimmed, ...prev].slice(0, 20));
    setHistCursor(-1);

    const [cmd, ...args] = trimmed.split(/\s+/);
    const lower = cmd.toLowerCase();
    const arg = args.join(' ').trim();

    switch (lower) {
      case 'help':
        appendLine(
          'output',
          [
            'Available commands:',
            '  help         List supported commands',
            '  whoami       Display developer profile summary',
            '  projects     List published projects from MongoDB',
            '  experience   Display work history timeline',
            '  skills       Show core technology stack',
            '  contact      Show email & social links',
            '  open <slug>  Navigate to a route or project slug (e.g. open learntoearn-labs)',
            '  clear        Clear terminal buffer',
            '  exit         Close terminal',
          ].join('\n')
        );
        break;
      case 'whoami':
        appendLine(
          'output',
          `${settings?.fullName || IDENTITY_DEFAULTS.fullName}\n${
            settings?.professionalTitle || IDENTITY_DEFAULTS.professionalTitle
          }\n${settings?.introSummary || IDENTITY_DEFAULTS.summary}`
        );
        break;
      case 'projects':
        if (!projects?.length) {
          appendLine('output', 'No published projects loaded yet.');
        } else {
          appendLine(
            'output',
            projects
              .map((p, idx) => `${idx + 1}. ${p.title} (/projects/${p.slug}) -> ${p.liveUrl || 'N/A'}`)
              .join('\n')
          );
        }
        break;
      case 'experience':
        if (!experience?.length) {
          appendLine('output', 'No experience records loaded.');
        } else {
          appendLine(
            'output',
            experience
              .map((e) => `• ${e.company} — ${e.role} (${e.startDateLabel} – ${e.endDateLabel})`)
              .join('\n')
          );
        }
        break;
      case 'skills': {
        const names = (skills || []).slice(0, 18).map((s) => s.name);
        appendLine('output', names.length ? names.join(' · ') : 'No skills loaded.');
        break;
      }
      case 'contact':
        appendLine(
          'output',
          [
            `Email: ${settings?.contactEmail || IDENTITY_DEFAULTS.email}`,
            `GitHub: ${settings?.socialLinks?.github || IDENTITY_DEFAULTS.githubUrl}`,
            `LinkedIn: ${settings?.socialLinks?.linkedin || IDENTITY_DEFAULTS.linkedinUrl}`,
          ].join('\n')
        );
        break;
      case 'open': {
        if (!arg) {
          appendLine('output', 'Usage: open <route-or-project-slug>');
          break;
        }
        const safeRoutes = {
          home: '/',
          about: '/about',
          projects: '/projects',
          experience: '/experience',
          resume: '/resume',
          contact: '/contact',
        };
        if (safeRoutes[arg.toLowerCase()]) {
          dispatch(setTerminalOpen(false));
          navigate(safeRoutes[arg.toLowerCase()]);
        } else {
          const match = (projects || []).find((p) => p.slug === arg.toLowerCase());
          if (match) {
            dispatch(setTerminalOpen(false));
            navigate(`/projects/${match.slug}`);
          } else {
            appendLine('output', `Unknown route or project slug: "${arg}"`);
          }
        }
        break;
      }
      case 'clear':
        setHistory([]);
        break;
      case 'exit':
      case 'quit':
        dispatch(setTerminalOpen(false));
        break;
      default:
        appendLine('output', `Unknown command "${cmd}". Type "help" to list valid commands.`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeCommand(input);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const next = Math.min(cmdHistory.length - 1, histCursor + 1);
      setHistCursor(next);
      setInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = histCursor - 1;
      if (next < 0) {
        setHistCursor(-1);
        setInput('');
      } else {
        setHistCursor(next);
        setInput(cmdHistory[next]);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Interactive developer terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[72] flex items-center justify-center bg-charcoal-950/85 p-4 backdrop-blur-sm"
          onClick={() => dispatch(setTerminalOpen(false))}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[min(460px,78vh)] w-full max-w-2xl flex-col overflow-hidden rounded-[2px] border border-charcoal-600 bg-charcoal-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-charcoal-700 bg-charcoal-900 px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs text-lime-accent">
                <TerminalIcon className="h-3.5 w-3.5" />
                <span>sarthak@portfolio ~ shell</span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setTerminalOpen(false))}
                aria-label="Close developer terminal"
                className="text-bone-400 hover:text-bone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto p-4 font-mono text-xs">
              {history.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words leading-relaxed ${
                    line.type === 'command' ? 'text-lime-accent' : 'text-bone-200'
                  }`}
                >
                  {line.text}
                </pre>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-charcoal-700 bg-charcoal-900 px-4 py-2.5 font-mono text-xs"
            >
              <span className="text-lime-accent">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a safe command (help, projects, experience, contact)..."
                aria-label="Developer terminal command input"
                className="w-full bg-transparent text-bone-100 placeholder:text-bone-500 focus:outline-none"
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

