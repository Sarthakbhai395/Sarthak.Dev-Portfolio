import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import { MotionReveal, SpotlightCard } from '@/animations/motionPrimitives';
import sarthakAbout from '@/assets/sarthak-about.jpg';
import { EDITORIAL_EASE, IDENTITY_DEFAULTS } from '@/constants/portfolio';
import { resolveAssetUrl } from '@/utils/formatters';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export function AboutSummarySection({ settings, compact = true }) {
  const { reducedMotion } = useMotionPreference();
  const interests =
    settings?.professionalInterests?.length > 0
      ? settings.professionalInterests
      : [
          'MERN & MEAN Web Applications',
          'REST API Architecture & Security',
          'Authentication & Access Control',
          'MongoDB & SQL Schema Modeling',
        ];

  const profileImageUrl = resolveAssetUrl(settings?.profileImage?.url) || sarthakAbout;

  return (
    <section id="about" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="01"
          eyebrow="About Me"
          title="Pragmatic engineering across frontend and backend."
          action={
            compact ? (
              <Button to="/about" variant="secondary" size="sm" className="w-full sm:w-auto">
                Full Background <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : null
          }
        />

        <MotionReveal>
          <div className="grid grid-cols-1 items-stretch gap-5 sm:gap-8 md:grid-cols-12">
            <div className="min-w-0 md:col-span-5 lg:col-span-4">
              <SpotlightCard className="h-full" hoverY={-3}>
                <div className="editorial-surface flex h-full flex-col justify-between p-4 sm:p-6">
                  <div className="overflow-hidden border border-charcoal-700 bg-charcoal-950">
                    <img
                      src={profileImageUrl}
                      alt={settings?.profileImage?.alt || settings?.fullName || 'Sarthak Bhatnagar'}
                      className="block aspect-square w-full object-cover object-top transition-transform duration-700 group-hover/spotlight:scale-[1.03] sm:aspect-[4/5]"
                      loading="lazy"
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 divide-x divide-charcoal-700 border-t border-charcoal-700 pt-3.5 font-mono text-xs sm:mt-5 sm:pt-4">
                    <div className="pr-3">
                      <span className="block text-[10px] uppercase tracking-wider text-bone-500">
                        Experience
                      </span>
                      <span className="text-bone-100">~2 Years</span>
                    </div>
                    <div className="pl-3">
                      <span className="block text-[10px] uppercase tracking-wider text-bone-500">
                        Location
                      </span>
                      <span className="text-bone-100">{settings?.location || 'India'}</span>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </div>

            <div className="min-w-0 md:col-span-7 lg:col-span-8">
              <SpotlightCard className="h-full" hoverY={-3}>
                <div className="editorial-surface flex h-full flex-col justify-between gap-5 p-4 sm:gap-8 sm:p-6 lg:p-8">
                  <div className="space-y-4 text-sm leading-relaxed text-bone-200 sm:text-base">
                    <p>{settings?.aboutBio || IDENTITY_DEFAULTS.summary}</p>
                    <p className="text-sm leading-relaxed text-bone-400">
                      {settings?.developmentPhilosophy ||
                        'Clean modular architecture, explicit validation boundaries, secure authentication flows, and responsive interfaces built for long-term maintainability.'}
                    </p>
                  </div>

                  <div className="space-y-4 border-t border-charcoal-700 pt-5 sm:pt-6">
                    <p className="mono-label">Professional Focus Areas</p>
                    <div className="flex flex-wrap gap-2">
                      {interests.map((item, idx) => (
                        <motion.span
                          key={item}
                          initial={{ opacity: 0, y: 8 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.1 }}
                          transition={{ duration: 0.38, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                          whileHover={reducedMotion ? undefined : { y: -2, scale: 1.02 }}
                          className="inline-block"
                        >
                          <Tag>{item}</Tag>
                        </motion.span>
                      ))}
                    </div>
                    {compact && (
                      <div className="pt-2">
                        <Link
                          to="/experience"
                          className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-lime-accent hover:underline"
                        >
                          <span>Inspect Career Timeline &amp; Technical Stack</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
