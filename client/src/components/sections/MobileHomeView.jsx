import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  Github,
  Handshake,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import sarthakPortrait from '@/assets/sarthak-portrait.jpg';
import { ProjectPreviewGraphic } from '@/components/projects/ProjectPreviewGraphic';
import { EDITORIAL_EASE, IDENTITY_DEFAULTS } from '@/constants/portfolio';
import { isSafeHttpUrl, resolveAssetUrl } from '@/utils/formatters';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const DEFAULT_MOBILE_SKILLS = [
  { name: 'React.js' },
  { name: 'Node.js' },
  { name: 'MongoDB' },
  { name: 'Express.js' },
  { name: 'Angular' },
  { name: 'Tailwind CSS' },
  { name: 'JavaScript' },
  { name: 'GitHub' },
  { name: 'SQL' },
];

function SkillOfficialIcon({ name = '' }) {
  const key = name.trim().toLowerCase();

  if (key.includes('github')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden="true">
        <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.52.1.71-.23.71-.5v-1.78c-2.92.63-3.54-1.41-3.54-1.41-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.61 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.41-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.26-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08A10.1 10.1 0 0 1 12 6.58c.89 0 1.79.12 2.63.35 2.01-1.36 2.89-1.08 2.89-1.08.57 1.45.21 2.52.1 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.96v2.9c0 .28.19.61.72.5A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
      </svg>
    );
  }

  if (key.includes('git')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path
          fill="#F05032"
          d="M21.62 11.11 12.89 2.38a1.29 1.29 0 0 0-1.82 0L9.26 4.19l2.3 2.3a1.53 1.53 0 0 1 1.94 1.95l2.22 2.22a1.53 1.53 0 1 1-.92.87l-2.07-2.07v5.44a1.53 1.53 0 1 1-1.26-.05V9.31a1.53 1.53 0 0 1-.83-2.01L8.38 5.04l-6 6a1.29 1.29 0 0 0 0 1.82l8.73 8.73a1.29 1.29 0 0 0 1.82 0l8.69-8.66a1.29 1.29 0 0 0 0-1.82Z"
        />
      </svg>
    );
  }

  if (key.includes('react')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
        <g stroke="#61DAFB" strokeWidth="1.25" fill="none">
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
        </g>
      </svg>
    );
  }

  if (key.includes('angular')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path fill="#DD0031" d="M12 2 3 5.2l1.4 11.7L12 22l7.6-5.1L21 5.2 12 2Z" />
        <path fill="#C3002F" d="M12 2v20l7.6-5.1L21 5.2 12 2Z" />
        <path fill="#FFF" d="M12 4.8 6.8 16.5h2l1-2.6h4.4l1 2.6h2L12 4.8Zm1.4 7.3h-2.8L12 8.7l1.4 3.4Z" />
      </svg>
    );
  }

  if (key.includes('node')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path
          fill="#539E43"
          d="M12 2 3.3 7v10L12 22l8.7-5V7L12 2Zm3.9 12.7c0 1.4-1 2.2-2.6 2.2-1.2 0-2-.5-2.4-1.3l1-.6c.3.5.7.8 1.4.8.8 0 1.3-.4 1.3-1.1V9.5h1.3v5.2Z"
        />
      </svg>
    );
  }

  if (key.includes('mongo')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path
          fill="#47A248"
          d="M12.3 2.1c-.2-.3-.4-.3-.6 0C9.1 5.8 7 9.1 7 12.8c0 3.5 2 6.2 4.6 7.3v2.3h.8v-2.3c2.6-1.1 4.6-3.8 4.6-7.3 0-3.7-2.1-7-4.7-10.7Z"
        />
        <path fill="#A6E29E" d="M12 4.2v15.4c2.3-1 4-3.4 4-6.7 0-3.1-1.6-6-4-8.7Z" opacity="0.55" />
      </svg>
    );
  }

  if (key.includes('express')) {
    return (
      <span className="font-mono text-sm font-bold tracking-tighter text-white">ex</span>
    );
  }

  if (key.includes('tailwind')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path
          fill="#38BDF8"
          d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.4 10.85 14.54 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.6 7.15 14.46 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.4 16.85 9.54 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.6 13.15 9.46 12 7 12Z"
        />
      </svg>
    );
  }

  if (key.includes('javascript') || key === 'js') {
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#F7DF1E] font-mono text-[11px] font-extrabold text-black">
        JS
      </span>
    );
  }

  if (key.includes('typescript') || key === 'ts') {
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#3178C6] font-mono text-[11px] font-extrabold text-white">
        TS
      </span>
    );
  }

  if (key.includes('html')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path fill="#E34F26" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" />
        <path fill="#FFF" d="M7.5 7.5h9l-.3 2.2H9.9l.2 2.1h5.8l-.6 5.2-3.3.9-3.3-.9-.2-2.4h2l.1 1.1 1.4.4 1.4-.4.2-2H8.1l-.6-6.2Z" />
      </svg>
    );
  }

  if (key.includes('css')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path fill="#1572B6" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" />
        <path fill="#FFF" d="M7.5 7.5h9l-.3 2.1h-6.1l.2 2h5.7l-.6 5.3-3.4 1-3.4-1-.2-2.2h2l.1 1 1.5.4 1.5-.4.2-2.1H8.2l-.2-2.1h5.6l.1-1.9H7.7l-.2-2.1Z" />
      </svg>
    );
  }

  if (key.includes('redux')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path
          fill="#764ABC"
          d="M15.8 16.9a2 2 0 1 0 1.4 1.9c3-.9 4.5-3.6 3.7-6.4-.6-2-2.5-3.2-4.6-3.2-.6-2.3-2.6-4-5-4-2.5 0-4.6 1.8-5 4.2a2 2 0 1 0 1.3 1.9c0-.4-.1-.8-.3-1.1.4-1.8 1.9-3.1 3.9-3.1 2 0 3.6 1.4 3.9 3.4l.1.6.6-.1c1.7-.3 3.3.6 3.8 2.2.6 2-.5 4.1-2.5 4.8a2 2 0 0 0-1.3-.1Zm-7.6-1.5a2 2 0 1 0-1.9 1.3c1.2 2.4 3.9 3.6 6.4 2.8 1-.3 1.9-1 2.5-1.8l-1.1-1.1c-.4.5-1 .9-1.7 1.1-1.7.6-3.5-.2-4.3-1.8l.1-.5Z"
        />
      </svg>
    );
  }

  if (key.includes('sql') || key.includes('mysql') || key.includes('postgres')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7" ry="2.8" fill="#38BDF8" />
        <path fill="#0284C7" d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6c0 1.55-3.13 2.8-7 2.8S5 7.55 5 6Z" />
      </svg>
    );
  }

  const short = name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'JS';
  return <span className="font-mono text-xs font-bold text-lime-accent">{short}</span>;
}

export function MobileHomeView({ settings, projects = [], skills = [] }) {
  const { reducedMotion } = useMotionPreference();
  const fullName = settings?.fullName || IDENTITY_DEFAULTS.fullName;
  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Sarthak';
  const lastName = nameParts.slice(1).join(' ') || 'Bhatnagar';

  const portraitUrl = resolveAssetUrl(settings?.profileImage?.url) || sarthakPortrait;
  const githubUrl = isSafeHttpUrl(settings?.socialLinks?.github)
    ? settings.socialLinks.github
    : IDENTITY_DEFAULTS.githubUrl;
  const linkedinUrl = isSafeHttpUrl(settings?.socialLinks?.linkedin)
    ? settings.socialLinks.linkedin
    : IDENTITY_DEFAULTS.linkedinUrl;
  const contactEmail = settings?.contactEmail || IDENTITY_DEFAULTS.email;

  const featured = projects.filter((p) => p.featured);
  const displayProjects = (featured.length > 0 ? featured : projects).slice(0, 3);
  const displaySkills = skills.length > 0 ? skills : DEFAULT_MOBILE_SKILLS;

  const scrollToAbout = () => {
    const el = document.getElementById('mobile-about');
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="container-editorial space-y-6 pt-5 pb-12">
      {/* 1. Compact Split Hero */}
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
        className="space-y-4"
      >
        <div className="grid grid-cols-12 items-center gap-3">
          <div className="col-span-7 min-w-0 space-y-2.5">
            <h1 className="font-display text-[30px] font-bold leading-[1.02] tracking-tight text-bone-50">
              <span className="block">{firstName}</span>
              <span className="block text-lime-accent">{lastName}</span>
            </h1>

            <div className="flex items-center gap-2 text-[11px] font-medium leading-snug">
              <span className="h-3.5 w-[2px] shrink-0 bg-lime-accent" aria-hidden="true" />
              <p className="truncate text-bone-200">
                Full Stack Developer |{' '}
                <span className="text-lime-accent">MERN &amp; MEAN</span>
              </p>
            </div>

            <p className="line-clamp-4 text-[11.5px] leading-relaxed text-bone-400">
              {settings?.introSummary || IDENTITY_DEFAULTS.summary}
            </p>
          </div>

          <div className="col-span-5 flex justify-end">
            <div className="relative w-full max-w-[148px] rotate-[2deg] overflow-hidden rounded-2xl border border-lime-accent/65 bg-charcoal-950 shadow-[0_0_24px_rgba(213,244,91,0.18)]">
              <img
                src={portraitUrl}
                alt={settings?.profileImage?.alt || `${fullName} portrait`}
                className="block aspect-[4/5] w-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-2.5 pt-1">
          <Link
            to="/projects"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-lime-accent px-4 text-xs font-semibold text-black shadow-[0_4px_18px_rgba(213,244,91,0.25)] transition-transform active:scale-[0.98]"
          >
            <span>View Projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-charcoal-900/70 px-4 text-xs font-medium text-bone-100 transition-colors hover:border-lime-accent/60 active:scale-[0.98]"
          >
            <span>Contact Me</span>
            <Mail className="h-3.5 w-3.5 text-bone-300" />
          </Link>
        </div>

        {/* Social Icon Row + Scroll Indicator */}
        <div className="flex flex-col items-center gap-3 pt-1">
          <div className="flex w-full items-center gap-2.5">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-charcoal-900 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-charcoal-900 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${contactEmail}`}
              aria-label="Email"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-charcoal-900 text-bone-200 transition-colors hover:border-lime-accent hover:text-lime-accent"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>

          <button
            type="button"
            onClick={scrollToAbout}
            aria-label="Scroll to About Me"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-charcoal-900/80 text-bone-300 transition-colors hover:border-lime-accent hover:text-lime-accent"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.section>

      {/* 2. About Me Card (Spacious, Clean Professional Layout) */}
      <section
        id="mobile-about"
        className="space-y-4 rounded-2xl border border-lime-accent/30 bg-[#0e110d] p-5 shadow-[0_0_28px_rgba(213,244,91,0.06)]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-[3px] shrink-0 rounded-full bg-lime-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-bone-50">
              About Me
            </h2>
          </div>
          <span className="rounded-full border border-lime-accent/30 bg-lime-accent/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-lime-accent">
            MERN &amp; MEAN
          </span>
        </div>

        <p className="text-[13px] leading-[1.7] text-bone-300">
          {settings?.aboutBio || IDENTITY_DEFAULTS.summary}
        </p>

        {/* Clean 3-column Stat Strip */}
        <div className="grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-black/50 py-3">
          <div className="flex flex-col items-center justify-center px-2 text-center">
            <Briefcase className="mb-1.5 h-4 w-4 text-lime-accent" />
            <p className="font-display text-sm font-bold leading-none text-bone-50">~2+</p>
            <p className="mt-1 text-[10px] text-bone-400">Years Exp</p>
          </div>

          <div className="flex flex-col items-center justify-center px-2 text-center">
            <Award className="mb-1.5 h-4 w-4 text-lime-accent" />
            <p className="font-display text-sm font-bold leading-none text-bone-50">
              {projects.length > 0 ? `${projects.length}+` : '3+'}
            </p>
            <p className="mt-1 text-[10px] text-bone-400">Projects</p>
          </div>

          <div className="flex flex-col items-center justify-center px-2 text-center">
            <Code2 className="mb-1.5 h-4 w-4 text-lime-accent" />
            <p className="font-display text-sm font-bold leading-none text-bone-50">100%</p>
            <p className="mt-1 text-[10px] text-bone-400">Dedication</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <Link
            to="/about"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-lime-accent/50 bg-lime-accent/10 px-4 text-xs font-medium text-lime-accent transition-colors hover:bg-lime-accent/20"
          >
            <span>Know More</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-bone-400">
            <MapPin className="h-3.5 w-3.5 text-lime-accent/80" />
            <span>{settings?.location || 'India'}</span>
          </span>
        </div>
      </section>

      {/* 3. My Skills Card (Official Symbols + Names) */}
      <section className="space-y-4 rounded-2xl border border-lime-accent/25 bg-[#0e110d] p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-[3px] shrink-0 rounded-full bg-lime-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-bone-50">
              My Skills
            </h2>
          </div>
          <Link
            to="/experience"
            className="inline-flex items-center gap-1 text-xs font-medium text-lime-accent hover:underline"
          >
            <span>All Skills</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {displaySkills.map((skill, idx) => (
            <div
              key={skill._id || skill.name || idx}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/55 px-2 py-3 text-center transition-colors hover:border-lime-accent/40"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-charcoal-900/90">
                <SkillOfficialIcon name={skill.name} />
              </span>
              <span className="w-full truncate text-[11px] font-medium text-bone-200">
                {skill.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. My Projects Card */}
      <section className="space-y-4 rounded-2xl border border-lime-accent/25 bg-[#0e110d] p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-[3px] shrink-0 rounded-full bg-lime-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-bone-50">
              My Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-xs font-medium text-lime-accent hover:underline"
          >
            <span>View All Projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {displayProjects.length === 0 ? (
          <p className="text-xs text-bone-400">
            Projects will appear here once published in the Admin CMS.
          </p>
        ) : (
          <div className="space-y-3">
            {displayProjects.map((project, idx) => {
              const thumbUrl = resolveAssetUrl(project?.thumbnail?.url);
              const hasLiveUrl = isSafeHttpUrl(project?.liveUrl);
              const orderLabel = String(idx + 1).padStart(2, '0');

              return (
                <div
                  key={project._id || project.slug}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/60 p-3"
                >
                  <Link
                    to={`/projects/${project.slug}`}
                    className="block h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-charcoal-950"
                  >
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={project.thumbnail?.alt || project.title}
                        className="h-full w-full object-cover object-top"
                        loading="lazy"
                      />
                    ) : (
                      <ProjectPreviewGraphic
                        title={project.title}
                        category={project.category}
                        liveUrl={project.liveUrl}
                        index={orderLabel}
                      />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="truncate font-display text-sm font-semibold text-bone-50 hover:text-lime-accent"
                      >
                        {project.title}
                      </Link>
                      {hasLiveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live site`}
                          className="shrink-0 text-lime-accent"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <p className="line-clamp-2 text-[11px] leading-snug text-bone-400">
                      {project.shortDescription || project.overview}
                    </p>

                    {project.techStack?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {project.techStack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-bone-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/projects/${project.slug}`}
                    aria-label={`Open ${project.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-charcoal-900 text-lime-accent transition-colors hover:border-lime-accent"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Bottom CTA Banner */}
      <Link
        to="/contact"
        className="flex items-center justify-between gap-3 rounded-2xl border border-lime-accent/35 bg-gradient-to-r from-[#12170d] via-[#0e110d] to-[#12170d] p-4 shadow-[0_0_24px_rgba(213,244,91,0.08)] transition-colors hover:border-lime-accent/60"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-accent/15 text-lime-accent">
            <Handshake className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-semibold text-bone-50">
              Let&apos;s Build Something Amazing Together
            </p>
            <p className="truncate text-[10.5px] text-bone-400">
              Feel free to reach out for collaborations or opportunities.
            </p>
          </div>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime-accent text-black">
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}
