import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import {
  Code2,
  Cpu,
  Gauge,
  Layers,
  LayoutDashboard,
  Network,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SpotlightCard } from '@/animations/motionPrimitives';
import { ensureGsapRegistered } from '@/animations/gsapHelpers';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const SILK_EASE = [0.16, 1, 0.3, 1];

const SERVICE_ICONS = {
  'full-stack-development': Layers,
  'mern-development': Cpu,
  'mean-development': Code2,
  'api-development': Network,
  'e-commerce-development': ShoppingBag,
  'admin-dashboard-development': LayoutDashboard,
  'website-maintenance': Wrench,
  'performance-optimization': Gauge,
};

function getServiceIcon(service) {
  const key = (service?.slug || service?.title || '').toLowerCase().trim();
  if (SERVICE_ICONS[key]) return SERVICE_ICONS[key];
  const match = Object.keys(SERVICE_ICONS).find(
    (k) => key.includes(k.replace(/-/g, ' ')) || key.includes(k.split('-')[0])
  );
  return match ? SERVICE_ICONS[match] : Layers;
}

export function ServicesSection({ services = [] }) {
  const gridRef = useRef(null);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const container = gridRef.current;
    if (!container || reducedMotion || services.length === 0) return undefined;

    // Avoid hiding cards in non-layout test environments such as jsdom
    if (typeof window === 'undefined' || navigator.userAgent.includes('jsdom')) {
      return undefined;
    }

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('[data-service-card]');
      const rules = gsap.utils.toArray('[data-service-rule]');

      gsap.fromTo(
        cards,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: { amount: 0.38, from: 'start' },
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: container,
            start: 'top 95%',
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      if (rules.length > 0) {
        gsap.fromTo(
          rules,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.72,
            stagger: { amount: 0.38, from: 'start' },
            ease: 'power3.inOut',
            transformOrigin: 'left center',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: container,
              start: 'top 95%',
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      ScrollTrigger.refresh();
    }, container);

    return () => ctx.revert();
  }, [reducedMotion, services.length]);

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
          <div
            ref={gridRef}
            className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
          >
            {services.map((service, idx) => {
              const Icon = getServiceIcon(service);

              return (
                <div
                  key={service._id || service.slug || idx}
                  data-service-card
                  className="flex min-w-0"
                >
                  <SpotlightCard className="flex w-full min-w-0" hoverY={-5}>
                    <article className="editorial-surface group relative flex w-full flex-col justify-between overflow-hidden p-5 transition-colors duration-300 ease-out hover:border-lime-accent/55 sm:p-6">
                      {/* Classic top hairline accent */}
                      <span
                        data-service-rule
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-lime-accent/60 via-charcoal-600 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-medium text-lime-accent">
                            {String(idx + 1).padStart(2, '0')} /
                          </span>

                          <motion.span
                            whileHover={reducedMotion ? undefined : { scale: 1.08, rotate: -4 }}
                            transition={{ duration: 0.25, ease: SILK_EASE }}
                            className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-charcoal-700 bg-charcoal-950 text-bone-400 transition-colors duration-300 ease-out group-hover:border-lime-accent/50 group-hover:text-lime-accent"
                          >
                            <Icon className="h-4 w-4" />
                          </motion.span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-display text-lg font-semibold text-bone-100 transition-colors duration-300 group-hover:text-lime-accent">
                            {service.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-bone-400 transition-colors duration-300 group-hover:text-bone-300">
                            {service.summary}
                          </p>
                        </div>
                      </div>

                      {service.deliverables?.length > 0 && (
                        <ul className="relative z-10 mt-6 space-y-2 border-t border-charcoal-700/80 pt-4 text-xs text-bone-300">
                          {service.deliverables.map((item, dIdx) => (
                            <motion.li
                              key={dIdx}
                              whileHover={reducedMotion ? undefined : { x: 4 }}
                              transition={{ duration: 0.22, ease: SILK_EASE }}
                              className="flex items-start gap-2.5"
                            >
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-lime-accent transition-transform duration-300 group-hover:scale-125" />
                              <span className="leading-relaxed">{item}</span>
                            </motion.li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
