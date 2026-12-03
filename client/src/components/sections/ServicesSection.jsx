import { SectionHeader } from '@/components/ui/SectionHeader';
import { SpotlightCard, StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';

export function ServicesSection({ services = [] }) {
  return (
    <section id="services" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="05"
          eyebrow="Capabilities"
          title="Professional engineering services."
          description="End-to-end delivery from database schema and API contracts to responsive production interfaces."
        />

        {services.length === 0 ? (
          <div className="editorial-surface p-6 text-sm text-bone-400 sm:p-8">
            Service offerings can be added and published from the Admin CMS.
          </div>
        ) : (
          <StaggerGrid className="grid items-stretch gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {services.map((service, idx) => (
              <StaggerItem key={service._id || service.slug || idx} className="flex">
                <SpotlightCard className="flex w-full" hoverY={-4}>
                  <article className="editorial-surface group flex w-full flex-col justify-between gap-5 p-5 transition-colors duration-300 hover:border-lime-accent/55 sm:p-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-lime-accent">
                          {String(idx + 1).padStart(2, '0')} /
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-bone-500 transition-colors group-hover:text-lime-accent/80">
                          SERVICE
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-bone-100 transition-colors group-hover:text-lime-accent">
                        {service.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-bone-400">{service.summary}</p>
                    </div>

                    {service.deliverables?.length > 0 && (
                      <ul className="space-y-1.5 border-t border-charcoal-700 pt-4 text-xs text-bone-300">
                        {service.deliverables.map((item, dIdx) => (
                          <li key={dIdx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-lime-accent" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
