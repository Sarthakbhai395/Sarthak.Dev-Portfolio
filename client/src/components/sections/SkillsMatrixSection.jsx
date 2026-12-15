import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronRight,
  Cloud,
  Code2,
  Database,
  FlaskConical,
  Layers,
  Network,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SKILL_CATEGORIES } from '@/constants/portfolio';
import { SpotlightCard, StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const CATEGORY_META = {
  'Frontend Development': {
    icon: Code2,
    tagline: 'Responsive Component & UI Systems',
    explanation:
      'Building clean, responsive, and accessible single-page interfaces using React.js, Angular, modern JavaScript (ES2023+), Tailwind CSS, and Vite.',
    highlights: [
      'Modular reusable UI component architecture',
      'Mobile-first responsive layouts across phones, tablets & desktop',
      'Fast asset bundling & clean semantic markup',
    ],
  },
  'Backend Development': {
    icon: Server,
    tagline: 'Scalable Server Architecture',
    explanation:
      'Engineering structured Node.js and Express.js backend applications organized around clear MVC controllers, service layers, and centralized error handling.',
    highlights: [
      'Clean separation of routes, controllers, services & models',
      'Async error boundaries & structured JSON API responses',
      'Middleware pipelines for security, logging & uploads',
    ],
  },
  'Database Management': {
    icon: Database,
    tagline: 'Schema Design & Query Persistence',
    explanation:
      'Designing indexed schemas, structured relationships, and performant CRUD workflows across MongoDB Atlas, Mongoose ODM, and SQL databases.',
    highlights: [
      'Indexed schemas for fast filtered queries & pagination',
      'Soft-delete & audit-ready data modeling',
      'Strict schema-level constraints across NoSQL & SQL',
    ],
  },
  Authentication: {
    icon: ShieldCheck,
    tagline: 'Identity, Sessions & Access Control',
    explanation:
      'Implementing production authentication workflows with JWT tokens, HTTP-only cookies, CSRF validation, bcrypt hashing, and Google OAuth sign-in.',
    highlights: [
      'Protected admin CMS routes with session rotation',
      'Double-submit / token CSRF defenses on mutations',
      'Password hashing & role-gated route enforcement',
    ],
  },
  'API Development': {
    icon: Network,
    tagline: 'Versioned & Validated REST Contracts',
    explanation:
      'Building predictable /api/v1 REST endpoints protected by schema validation (Zod/Joi), Helmet security headers, CORS rules, and rate limiting.',
    highlights: [
      'Strict payload validation & XSS sanitization at boundaries',
      'Rate-limited login & public contact endpoints',
      'Consistent status codes & API pagination metadata',
    ],
  },
  'State Management': {
    icon: Layers,
    tagline: 'Predictable Client & Async State',
    explanation:
      'Coordinating global UI state, API caching, and reactive data streams using Redux Toolkit, React Context/Hooks, and RxJS Angular services.',
    highlights: [
      'Normalized Redux slices for auth, portfolio & UI state',
      'Clean loading, error & invalidation lifecycles',
      'Decoupled service hooks for data fetching',
    ],
  },
  Animation: {
    icon: Sparkles,
    tagline: '60fps Motion & Interactive Depth',
    explanation:
      'Crafting fluid GPU-accelerated UI transitions, hover choreography, scroll reveals, and subtle 3D geometry with Framer Motion, GSAP, and Three.js.',
    highlights: [
      'Transform & opacity animations engineered for smooth frames',
      'Reduced-motion accessibility preferences respected globally',
      'Spring micro-interactions across navigation & cards',
    ],
  },
  Testing: {
    icon: FlaskConical,
    tagline: 'Automated Quality Verification',
    explanation:
      'Validating backend routes, React UI workflows, and end-to-end user journeys using Vitest, React Testing Library, Supertest, and Playwright.',
    highlights: [
      'Integration API tests covering auth, CSRF & CRUD',
      'Component tests for forms, filters & CMS guards',
      'Real-browser Playwright E2E checks across viewports',
    ],
  },
  'DevOps and Deployment': {
    icon: Cloud,
    tagline: 'Production Environments & Delivery',
    explanation:
      'Configuring environment isolation, Git/GitHub workflows, cloud deployments (Vercel & Render), Cloudinary media handling, and email delivery.',
    highlights: [
      'Environment-based CORS, secrets & proxy configuration',
      'Production asset bundling & static caching headers',
      'Local & cloud storage adapters for images and PDFs',
    ],
  },
};

function getCategoryMeta(category) {
  return (
    CATEGORY_META[category] || {
      icon: Code2,
      tagline: 'Core Engineering Domain',
      explanation: `Hands-on engineering capabilities within ${category}.`,
      highlights: ['Production-tested patterns and clean implementation'],
    }
  );
}

export function SkillsMatrixSection({ skills = [] }) {
  const { reducedMotion } = useMotionPreference();
  const grouped = SKILL_CATEGORIES.map((category) => ({
    category,
    items: skills.filter((s) => s.category === category),
  })).filter((group) => group.items.length > 0);

  const [hoveredCategory, setHoveredCategory] = useState(null);

  const activeGroup =
    grouped.find((g) => g.category === hoveredCategory) || grouped[0] || null;
  const activeIndex = activeGroup
    ? grouped.findIndex((g) => g.category === activeGroup.category)
    : 0;
  const activeMeta = activeGroup ? getCategoryMeta(activeGroup.category) : null;
  const ActiveIcon = activeMeta?.icon || Code2;
  const silkEase = [0.16, 1, 0.3, 1];
  const railSpring = { type: 'spring', stiffness: 260, damping: 28, mass: 0.75 };

  return (
    <section id="skills" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="04"
          eyebrow="Technical Stack"
          title="Core engineering capabilities."
          description="Structured stack across frontend, backend, database management, authentication, API design, state, animation, testing, and deployment."
        />

        {grouped.length === 0 ? (
          <div className="editorial-surface p-6 text-sm text-bone-400 sm:p-8">
            Skills matrix is empty. Manage technical skills in the Admin CMS.
          </div>
        ) : (
          <LayoutGroup id="skills-vertical-showcase">
            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12 lg:gap-8">
              {/* Left side: vertically aligned interactive stack cards */}
              <StaggerGrid className="flex min-w-0 w-full flex-col gap-2.5 md:col-span-5 lg:col-span-5">
                {grouped.map((group, idx) => {
                  const meta = getCategoryMeta(group.category);
                  const Icon = meta.icon;
                  const isActive = activeGroup?.category === group.category;
                  const orderNum = String(idx + 1).padStart(2, '0');

                  return (
                    <StaggerItem key={group.category} className="min-w-0 w-full">
                      <div
                        onPointerEnter={(e) => {
                          if (e.pointerType !== 'touch') setHoveredCategory(group.category);
                        }}
                        onFocus={() => setHoveredCategory(group.category)}
                        onClick={() => setHoveredCategory(group.category)}
                        tabIndex={0}
                        role="button"
                        aria-expanded={isActive}
                        className={`group relative cursor-pointer overflow-hidden rounded-[2px] border p-4 transition-colors duration-300 ease-out focus-visible:outline-none sm:px-5 sm:py-4 ${
                          isActive
                            ? 'border-lime-accent/65 bg-charcoal-950'
                            : 'border-charcoal-700/90 bg-charcoal-950/90 hover:border-charcoal-500'
                        }`}
                      >
                        {/* Smooth gliding background pill across vertical cards */}
                        {isActive && (
                          <motion.div
                            layoutId="active-skill-backdrop"
                            transition={reducedMotion ? { duration: 0.01 } : railSpring}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-lime-accent/[0.09] via-charcoal-900/95 to-charcoal-900/80"
                          />
                        )}

                        {/* Smooth gliding lime rail */}
                        {isActive && (
                          <motion.span
                            layoutId="active-skill-rail"
                            transition={reducedMotion ? { duration: 0.01 } : railSpring}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-lime-accent shadow-[0_0_12px_rgba(213,244,91,0.5)]"
                          />
                        )}

                        <motion.div
                          animate={reducedMotion ? undefined : { x: isActive ? 5 : 0 }}
                          transition={{ duration: 0.3, ease: silkEase }}
                          className="relative z-10 flex min-w-0 items-center justify-between gap-3 pl-1 will-change-transform"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border transition-all duration-300 ease-out ${
                                isActive
                                  ? 'border-lime-accent/60 bg-lime-accent/15 text-lime-accent shadow-[0_0_16px_rgba(213,244,91,0.12)]'
                                  : 'border-charcoal-700 bg-charcoal-900 text-bone-400 group-hover:border-charcoal-500 group-hover:text-bone-200'
                              }`}
                            >
                              <Icon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:scale-105" />
                            </span>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono text-[11px] font-semibold transition-colors duration-300 ${
                                    isActive ? 'text-lime-accent' : 'text-bone-500'
                                  }`}
                                >
                                  {orderNum}
                                </span>
                                <h3
                                  className={`truncate font-display text-sm font-semibold transition-colors duration-300 sm:text-[15px] ${
                                    isActive
                                      ? 'text-lime-accent'
                                      : 'text-bone-100 group-hover:text-bone-50'
                                  }`}
                                >
                                  {group.category}
                                </h3>
                              </div>
                              <p className="mt-0.5 truncate font-mono text-[11px] text-bone-400 transition-colors duration-300 group-hover:text-bone-300">
                                {group.items.map((s) => s.name).join(' · ')}
                              </p>
                            </div>
                          </div>

                          <motion.span
                            animate={reducedMotion ? undefined : { x: isActive ? 4 : 0 }}
                            transition={{ duration: 0.28, ease: silkEase }}
                            className={`shrink-0 transition-colors duration-300 ${
                              isActive
                                ? 'text-lime-accent'
                                : 'text-bone-500 group-hover:text-bone-200'
                            }`}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </motion.span>
                        </motion.div>

                        {/* Mobile inline explanation drawer (< md screens) */}
                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{
                                opacity: 1,
                                height: 'auto',
                                transition: {
                                  height: { duration: 0.34, ease: silkEase },
                                  opacity: { duration: 0.26, delay: 0.05 },
                                },
                              }}
                              exit={{
                                opacity: 0,
                                height: 0,
                                transition: {
                                  height: { duration: 0.26, ease: silkEase },
                                  opacity: { duration: 0.16 },
                                },
                              }}
                              className="relative z-10 overflow-hidden md:hidden"
                            >
                              <div className="mt-3.5 space-y-3 border-t border-charcoal-700/80 pt-3.5 pl-1">
                                <p className="text-xs leading-relaxed text-bone-300">
                                  {meta.explanation}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {group.items.map((skill) => (
                                    <span
                                      key={skill._id || skill.name}
                                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-2 py-1 text-[11px] text-bone-200"
                                    >
                                      <span>{skill.name}</span>
                                      {skill.proficiencyLevel && (
                                        <span className="font-mono text-[9px] uppercase text-lime-accent">
                                          {skill.proficiencyLevel}
                                        </span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerGrid>

              {/* Right side: fluid dynamic explanation panel on hover (tablet & desktop) */}
              <div className="hidden min-w-0 md:sticky md:top-24 md:col-span-7 md:block lg:col-span-7">
                {activeGroup && activeMeta && (
                  <SpotlightCard hoverY={0}>
                    <div className="editorial-surface relative overflow-hidden border-charcoal-600/90 p-6 sm:p-8">
                      <div className="relative min-h-[430px]">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.div
                            key={activeGroup.category}
                            initial={
                              reducedMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: 12 }
                            }
                            animate={{
                              opacity: 1,
                              y: 0,
                              transition: reducedMotion
                                ? { duration: 0.01 }
                                : { duration: 0.34, ease: silkEase },
                            }}
                            exit={
                              reducedMotion
                                ? { opacity: 0 }
                                : {
                                    opacity: 0,
                                    y: -10,
                                    transition: { duration: 0.16, ease: 'easeOut' },
                                  }
                            }
                            className="w-full space-y-6 will-change-transform"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-charcoal-700 pb-5">
                              <div className="flex items-start gap-3.5">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-lime-accent/50 bg-lime-accent/15 text-lime-accent shadow-[0_0_18px_rgba(213,244,91,0.1)]">
                                  <ActiveIcon className="h-5 w-5" />
                                </span>
                                <div>
                                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-lime-accent">
                                    <span>{String(activeIndex + 1).padStart(2, '0')} /</span>
                                    <span>{activeMeta.tagline}</span>
                                  </div>
                                  <h3 className="mt-1 font-display text-xl font-semibold text-bone-50 sm:text-2xl">
                                    {activeGroup.category}
                                  </h3>
                                </div>
                              </div>

                              <span className="rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-2.5 py-1 font-mono text-[11px] text-bone-300">
                                {activeGroup.items.length}{' '}
                                {activeGroup.items.length === 1 ? 'Technology' : 'Technologies'}
                              </span>
                            </div>

                            {/* Brief Explanation */}
                            <div className="space-y-2">
                              <p className="mono-label">Overview &amp; Role</p>
                              <p className="text-sm leading-relaxed text-bone-200 sm:text-base">
                                {activeMeta.explanation}
                              </p>
                            </div>

                            {/* Key Engineering Focus */}
                            {activeMeta.highlights?.length > 0 && (
                              <div className="space-y-2.5 rounded-[2px] border border-charcoal-700/80 bg-charcoal-950/70 p-4">
                                <p className="mono-label">Key Focus Areas</p>
                                <ul className="space-y-2">
                                  {activeMeta.highlights.map((point) => (
                                    <li
                                      key={point}
                                      className="flex items-start gap-2.5 text-xs leading-relaxed text-bone-300 sm:text-sm"
                                    >
                                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-accent" />
                                      <span>{point}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Stack Technologies & Proficiency Breakdown */}
                            <div className="space-y-3 border-t border-charcoal-700 pt-5">
                              <p className="mono-label">Stack Breakdown</p>
                              <ul className="grid gap-2.5 sm:grid-cols-2">
                                {activeGroup.items.map((skill) => (
                                  <li
                                    key={skill._id || skill.name}
                                    className="flex items-center justify-between gap-2 rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3 py-2.5 text-sm text-bone-200 transition-colors duration-200 hover:border-charcoal-500"
                                  >
                                    <span className="flex items-center gap-2">
                                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime-accent" />
                                      <span>{skill.name}</span>
                                    </span>
                                    {skill.proficiencyLevel && (
                                      <span
                                        className={`shrink-0 font-mono text-[10px] uppercase tracking-wider ${
                                          skill.proficiencyLevel === 'Core'
                                            ? 'text-lime-accent'
                                            : 'text-bone-400'
                                        }`}
                                      >
                                        {skill.proficiencyLevel}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <p className="border-t border-charcoal-800 pt-3 font-mono text-[11px] text-bone-500">
                              Hover any vertical capability card on the left to inspect its explanation.
                            </p>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>
                  </SpotlightCard>
                )}
              </div>
            </div>
          </LayoutGroup>
        )}
      </div>
    </section>
  );
}
