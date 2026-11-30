import { SectionHeader } from '@/components/ui/SectionHeader';
import { StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';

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
  const steps =
    settings?.developmentProcess?.length > 0 ? settings.developmentProcess : DEFAULT_PROCESS;

  return (
    <section id="process" className="py-16 sm:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="06"
          eyebrow="Methodology"
          title="Development process."
          description="Structured execution from technical specification through security verification and deployment."
        />

        <StaggerGrid className="grid gap-px border border-charcoal-700 bg-charcoal-700 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, idx) => (
            <StaggerItem
              key={step.stepNumber || idx}
              className={`flex ${idx === steps.length - 1 && steps.length % 2 === 1 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
            >
              <div className="w-full bg-charcoal-950 p-6 space-y-4">
                <span className="inline-block font-mono text-xs font-medium text-lime-accent">
                  {step.stepNumber || String(idx + 1).padStart(2, '0')} /
                </span>
                <h3 className="font-display text-base font-semibold text-bone-100">{step.title}</h3>
                <p className="text-xs leading-relaxed text-bone-400">{step.description}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
