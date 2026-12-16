import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Download, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EDITORIAL_EASE, IDENTITY_DEFAULTS } from '@/constants/portfolio';
import sarthakPortrait from '@/assets/sarthak-portrait.jpg';
import { isSafeHttpUrl, resolveAssetUrl } from '@/utils/formatters';
import { portfolioApi } from '@/services/portfolioApi';
import { AmbientHeroField, FloatingPortraitFrame } from '@/animations/motionPrimitives';
import { useMotionPreference } from '@/hooks/useMotionPreference';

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
      staggerChildren: 0.085,
      delayChildren: 0.05,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 20, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EDITORIAL_EASE },
  },
};

export function HeroSection({ settings }) {
  const { reducedMotion } = useMotionPreference();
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
    <section className="relative overflow-hidden pt-5 pb-14 sm:pt-7 sm:pb-20 lg:pt-8 lg:pb-24">
      <AmbientHeroField />

      <div className="container-editorial">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="mb-6 flex flex-col gap-1.5 border border-charcoal-700 bg-charcoal-900/85 px-3.5 py-2.5 backdrop-blur-sm sm:mb-10 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-3"
        >
          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:gap-2.5 sm:text-xs">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reducedMotion && (
                <motion.span
                  animate={{ scale: [1, 2, 1], opacity: [0.75, 0, 0.75] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inline-flex h-full w-full rounded-full bg-lime-accent"
                />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-accent" />
            </span>
            <span className="font-semibold text-bone-100">
              {settings?.fullName || IDENTITY_DEFAULTS.fullName}
            </span>
            <span className="text-bone-500">/</span>
            <span className="text-bone-300">Full Stack Engineer · MERN &amp; MEAN</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] text-bone-400 sm:gap-x-4 sm:text-[11px]">
            <span className="text-lime-accent">~2 Years Industry Experience</span>
            <span className="text-bone-600">|</span>
            <span>REST APIs · JWT Auth · MongoDB &amp; SQL</span>
          </div>
        </motion.div>
      </div>

      <div className="container-editorial grid grid-cols-1 items-center gap-7 sm:gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="visible"
          className="order-2 min-w-0 space-y-5 sm:space-y-7 md:order-1 md:col-span-7"
        >
          <motion.div
            variants={heroItem}
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5"
          >
            {CORE_TECH_BADGES.map((tech, idx) => (
              <motion.span
                key={tech}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.055 * idx, ease: EDITORIAL_EASE }}
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -3, scale: 1.04, transition: { type: 'spring', stiffness: 420, damping: 20 } }
                }
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="group/pill relative inline-flex items-center justify-center overflow-hidden rounded-[2px] border border-lime-accent bg-lime-accent px-2.5 py-1.5 text-center text-[11px] font-semibold tracking-wide text-black shadow-sm select-none sm:justify-start sm:px-3 sm:text-xs"
              >
                {!reducedMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover/pill:translate-x-full"
                  />
                )}
                <span className="relative z-10">{tech}</span>
              </motion.span>
            ))}
          </motion.div>

          <motion.div variants={heroItem} className="space-y-2.5 sm:space-y-3">
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EDITORIAL_EASE }}
              className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent"
            >
              {settings?.fullName || IDENTITY_DEFAULTS.fullName}
            </motion.p>
            <div className="overflow-hidden">
              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.18, ease: EDITORIAL_EASE }}
                className="font-display text-editorial-hero font-semibold text-bone-50"
              >
                {settings?.heroHeadline || IDENTITY_DEFAULTS.professionalTitle}
              </motion.h1>
            </div>
          </motion.div>

          <motion.p
            variants={heroItem}
            className="max-w-2xl text-sm leading-relaxed text-bone-400 sm:text-base lg:text-lg"
          >
            {settings?.introSummary || IDENTITY_DEFAULTS.summary}
          </motion.p>

          <motion.div variants={heroItem} className="space-y-3 pt-1 sm:space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <motion.div
                whileHover={reducedMotion ? undefined : { y: -2, scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="col-span-2 sm:col-span-1"
              >
                <Button to="/projects" variant="primary" size="lg" className="min-h-[44px] w-full sm:w-auto">
                  Explore Selected Work
                  <ArrowDownRight className="h-4 w-4" />
                </Button>
              </motion.div>

              <motion.div
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              >
                <Button to="/resume" variant="secondary" size="lg" className="min-h-[44px] w-full sm:w-auto">
                  <FileText className="h-4 w-4" />
                  Resume
                </Button>
              </motion.div>

              <motion.a
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                href={portfolioApi.getResumeDownloadUrl()}
                download={settings?.resume?.filename || 'Sarthak-Bhatnagar-Resume.pdf'}
                onClick={handleResumeDownload}
                className="inline-flex h-12 min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] border border-charcoal-700 bg-charcoal-900/60 px-4 text-sm text-bone-300 transition-colors hover:border-lime-accent hover:text-lime-accent sm:w-auto sm:px-5"
              >
                <Download className="h-4 w-4" />
                PDF
              </motion.a>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <motion.a
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -3, scale: 1.02, transition: { type: 'spring', stiffness: 400, damping: 22 } }
                }
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#4B5563] bg-gradient-to-r from-[#0B0D0E] via-[#1F242D] to-[#374151] px-3.5 text-xs font-semibold tracking-wide text-[#F5F5F0] transition-colors hover:border-[#9CA3AF] sm:justify-start sm:px-4"
              >
                <Github className="h-4 w-4 shrink-0 text-[#D1D5DB]" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
              </motion.a>

              <motion.a
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -3, scale: 1.02, transition: { type: 'spring', stiffness: 400, damping: 22 } }
                }
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#0A66C2] bg-gradient-to-r from-[#FFFFFF] via-[#E0F2FE] to-[#BAE6FD] px-3.5 text-xs font-semibold tracking-wide text-[#0A66C2] transition-opacity hover:opacity-95 sm:justify-start sm:px-4"
              >
                <Linkedin className="h-4 w-4 shrink-0" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </motion.a>

              <motion.a
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -3, scale: 1.02, transition: { type: 'spring', stiffness: 400, damping: 22 } }
                }
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                href={`mailto:${contactEmail}`}
                className="col-span-2 inline-flex h-11 min-h-[44px] max-w-full items-center justify-center gap-2 rounded-[2px] border border-[#EA4335] bg-gradient-to-r from-[#FFFFFF] via-[#FEE2E2] to-[#FECACA] px-3.5 text-xs font-semibold tracking-wide text-[#B91C1C] transition-opacity hover:opacity-95 sm:col-span-1 sm:justify-start sm:px-4"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{contactEmail}</span>
              </motion.a>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.16, ease: EDITORIAL_EASE }}
          className="order-1 flex min-w-0 justify-center md:order-2 md:col-span-5 md:justify-end"
        >
          <FloatingPortraitFrame className="w-full max-w-[230px] sm:max-w-[280px] md:max-w-full lg:max-w-[350px]">
            <img
              src={portraitUrl}
              alt={settings?.profileImage?.alt || 'Sarthak Bhatnagar portrait'}
              className="block aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover/portrait:scale-[1.02]"
            />
          </FloatingPortraitFrame>
        </motion.div>
      </div>
    </section>
  );
}
