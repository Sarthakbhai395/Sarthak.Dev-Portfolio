import { motion } from 'framer-motion';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const DEFAULT_PROCESS = [
  {
    stepNumber: '01',
    title: 'Discovery & Architecture',
    description:
      'Clarify domain requirements, user workflows, and data models before committing to implementation details.',
  },
  {
    stepNumber: '02',
    title: 'Schema & API Contracts',
    description:
      'Design normalized MongoDB or SQL schemas, validation boundaries, authentication flows, and versioned REST endpoints.',
  },
  {
    stepNumber: '03',
    title: 'Iterative UI & Integration',
    description:
      'Build accessible, responsive React or Angular interfaces integrated cleanly with backend state and error handling.',
  },
  {
    stepNumber: '04',
    title: 'Security & Automated Testing',
    description:
      'Verify API behavior, input sanitization, auth rules, and core user journeys prior to production release.',
  },
  {
    stepNumber: '05',
    title: 'Deployment & Monitoring',
    description:
      'Configure environment separation, media pipelines, monitoring readiness, and clean documentation.',
  },
];

export function ProcessSection({ settings }) {
  const { reducedMotion } = useMotionPreference();
  const steps =
    settings?.developmentProcess?.length > 0 ? settings.developmentProcess : DEFAULT_PROCESS;

  return (
    <section id="process" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="06"
          eyebrow="Methodology"
          title="Development process."
          description="Structured execution from technical specification through security verification and deployment."
        />

        <StaggerGrid className="grid grid-cols-1 gap-px border border-charcoal-700 bg-charcoal-700 sm:grid-cols-2 xl:grid-cols-5">
          {steps.map((step, idx) => (
            <StaggerItem
              key={step.stepNumber || idx}
              className={`flex min-w-0 ${idx === steps.length - 1 && steps.length % 2 === 1 ? 'sm:col-span-2 xl:col-span-1' : ''}`}
            >
              <motion.div
                whileHover={reducedMotion ? undefined : { backgroundColor: '#121519', y: -2 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="group relative w-full space-y-2.5 overflow-hidden bg-charcoal-950 p-4 sm:space-y-4 sm:p-6"
              >
                {!reducedMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-lime-accent transition-transform duration-300 group-hover:scale-x-100"
                  />
                )}
                <span className="inline-block font-mono text-xs font-medium text-lime-accent">
                  {step.stepNumber || String(idx + 1).padStart(2, '0')} /
                </span>
                <h3 className="font-display text-base font-semibold text-bone-100 transition-colors group-hover:text-lime-accent">
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-bone-400">{step.description}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
