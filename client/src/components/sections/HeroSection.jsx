import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Download, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EDITORIAL_EASE, IDENTITY_DEFAULTS } from '@/constants/portfolio';
import sarthakPortrait from '@/assets/sarthak-portrait.jpg';
import { isSafeHttpUrl, resolveAssetUrl } from '@/utils/formatters';
import { portfolioApi } from '@/services/portfolioApi';

const CORE_TECH_BADGES = [
  'MERN Stack',
  'MEAN Stack',
  'React.js',
  'Angular',
  'Node.js & Express',
  'MongoDB & SQL',
];

const heroContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EDITORIAL_EASE },
  },
};

export function HeroSection({ settings }) {
  const githubUrl = isSafeHttpUrl(settings?.socialLinks?.github)
    ? settings.socialLinks.github
    : IDENTITY_DEFAULTS.githubUrl;
  const linkedinUrl = isSafeHttpUrl(settings?.socialLinks?.linkedin)
    ? settings.socialLinks.linkedin
    : IDENTITY_DEFAULTS.linkedinUrl;
  const contactEmail = settings?.contactEmail || IDENTITY_DEFAULTS.email;
  const portraitUrl = resolveAssetUrl(settings?.profileImage?.url) || sarthakPortrait;

  const handleResumeDownload = () => {
    portfolioApi.trackEvent({ eventType: 'resume_download', path: '/resume' });
  };

  return (
    <section className="relative overflow-hidden pt-5 pb-16 sm:pt-7 sm:pb-20 lg:pt-8 lg:pb-24">
      <div className="container-editorial">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-charcoal-700 bg-charcoal-900/90 px-4 py-3 sm:mb-10"
        >
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-block h-2 w-2 rounded-full bg-lime-accent" aria-hidden="true" />
            <span className="font-semibold text-bone-100">
              {settings?.fullName || IDENTITY_DEFAULTS.fullName}
            </span>
            <span className="text-bone-500">/</span>
            <span className="text-bone-300">Full Stack Engineer · MERN &amp; MEAN</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-bone-400">
            <span className="text-lime-accent">~2 Years Industry Experience</span>
            <span className="hidden sm:inline text-bone-500">|</span>
            <span>REST APIs · JWT Auth · MongoDB &amp; SQL</span>
          </div>
        </motion.div>
      </div>

      <div className="container-editorial grid items-center gap-12 lg:grid-cols-12">
        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="visible"
          className="space-y-7 lg:col-span-7"
        >
          <motion.div variants={heroItem} className="flex flex-wrap items-center gap-2.5">
            {CORE_TECH_BADGES.map((tech, idx) => (
              <motion.span
                key={tech}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * idx, ease: EDITORIAL_EASE }}
                whileHover={{ y: -2, scale: 1.03 }}
                className="inline-flex items-center rounded-[2px] border border-lime-accent bg-lime-accent px-3 py-1.5 text-xs font-semibold tracking-wide text-black shadow-sm select-none"
              >
                {tech}
              </motion.span>
            ))}
          </motion.div>

          <motion.div variants={heroItem} className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent">
              {settings?.fullName || IDENTITY_DEFAULTS.fullName}
            </p>
            <h1 className="font-display text-editorial-hero font-semibold text-bone-50">
              {settings?.heroHeadline || IDENTITY_DEFAULTS.professionalTitle}
            </h1>
          </motion.div>

          <motion.p
            variants={heroItem}
            className="max-w-2xl text-base leading-relaxed text-bone-400 sm:text-lg"
          >
            {settings?.introSummary || IDENTITY_DEFAULTS.summary}
          </motion.p>

          <motion.div variants={heroItem} className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <Button to="/projects" variant="primary" size="lg">
                Explore Selected Work
                <ArrowDownRight className="h-4 w-4" />
              </Button>

              <Button to="/resume" variant="secondary" size="lg">
                <FileText className="h-4 w-4" />
                Resume
              </Button>

              <a
                href={portfolioApi.getResumeDownloadUrl()}
                onClick={handleResumeDownload}
                className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-charcoal-700 bg-charcoal-900/60 px-5 text-sm text-bone-300 transition-colors hover:border-lime-accent hover:text-lime-accent"
              >
                <Download className="h-4 w-4" />
                PDF
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#4B5563] bg-gradient-to-r from-[#0B0D0E] via-[#1F242D] to-[#374151] px-4 text-xs font-semibold tracking-wide text-[#F5F5F0] transition-colors hover:border-[#9CA3AF]"
              >
                <Github className="h-4 w-4 text-[#D1D5DB]" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
              </motion.a>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#0A66C2] bg-gradient-to-r from-[#FFFFFF] via-[#E0F2FE] to-[#BAE6FD] px-4 text-xs font-semibold tracking-wide text-[#0A66C2] transition-opacity hover:opacity-95"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </motion.a>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href={`mailto:${contactEmail}`}
                className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[#EA4335] bg-gradient-to-r from-[#FFFFFF] via-[#FEE2E2] to-[#FECACA] px-4 text-xs font-semibold tracking-wide text-[#B91C1C] transition-opacity hover:opacity-95"
              >
                <Mail className="h-4 w-4" />
                <span>{contactEmail}</span>
              </motion.a>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16, ease: EDITORIAL_EASE }}
          className="flex justify-center lg:col-span-5 lg:justify-end"
        >
          <div className="editorial-surface w-full max-w-[340px] overflow-hidden">
            <img
              src={portraitUrl}
              alt={settings?.profileImage?.alt || 'Sarthak Bhatnagar portrait'}
              className="block h-auto w-full"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
