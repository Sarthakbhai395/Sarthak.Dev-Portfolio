import { Quote } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { VaeroxFreelanceShowcase } from '@/components/sections/VaeroxFreelanceShowcase';
import {
  MotionReveal,
  SpotlightCard,
  StaggerGrid,
  StaggerItem,
} from '@/animations/motionPrimitives';

export function TestimonialsSection({ testimonials = [] }) {
  return (
    <section id="testimonials" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="07"
          eyebrow="Endorsements"
          title="Client & colleague testimonials."
          description="Verified feedback published directly through the portfolio management system."
        />

        {testimonials.length === 0 ? (
          <MotionReveal>
            <SpotlightCard hoverY={-2}>
              <div className="editorial-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                <div className="space-y-1">
                  <p className="font-display text-base font-medium text-bone-100">
                    Verified endorsements awaiting publication
                  </p>
                  <p className="text-sm text-bone-400">
                    Only verified client and team endorsements published in the Admin CMS are displayed here.
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs uppercase tracking-wider text-lime-accent">
                  CMS Managed
                </span>
              </div>
            </SpotlightCard>
          </MotionReveal>
        ) : (
          <StaggerGrid className="grid grid-cols-1 items-stretch gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <StaggerItem key={item._id} className="flex min-w-0">
                <SpotlightCard className="flex w-full min-w-0" hoverY={-4}>
                  <blockquote className="editorial-surface group flex w-full flex-col justify-between gap-6 p-6 transition-colors duration-300 hover:border-lime-accent/50 sm:p-7">
                    <div className="space-y-4">
                      <Quote className="h-5 w-5 text-lime-accent transition-transform duration-300 group-hover:scale-110" />
                      <p className="text-sm leading-relaxed text-bone-200">“{item.quote}”</p>
                    </div>
                    <footer className="border-t border-charcoal-700 pt-4">
                      <p className="font-display text-sm font-semibold text-bone-100">
                        {item.authorName}
                      </p>
                      <p className="font-mono text-xs text-bone-400">
                        {[item.authorRole, item.company].filter(Boolean).join(' · ')}
                      </p>
                    </footer>
                  </blockquote>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        <VaeroxFreelanceShowcase />
      </div>
    </section>
  );
}
