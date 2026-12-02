import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import { MotionReveal } from '@/animations/motionPrimitives';
import sarthakAbout from '@/assets/sarthak-about.jpg';
import { IDENTITY_DEFAULTS } from '@/constants/portfolio';
import { resolveAssetUrl } from '@/utils/formatters';

export function AboutSummarySection({ settings, compact = true }) {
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
    <section id="about" className="py-16 sm:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="01"
          eyebrow="About Me"
          title="Pragmatic engineering across frontend and backend."
          action={
            compact ? (
              <Button to="/about" variant="secondary" size="sm">
                Full Background <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : null
          }
        />

        <MotionReveal>
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="editorial-surface flex h-full flex-col justify-between p-6">
                <div className="overflow-hidden border border-charcoal-700 bg-charcoal-950">
                  <img
                    src={profileImageUrl}
                    alt={settings?.profileImage?.alt || settings?.fullName || 'Sarthak Bhatnagar'}
                    className="block h-auto w-full object-cover object-top"
                    loading="lazy"
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-charcoal-700 pt-4 font-mono text-xs">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-bone-500">
                      Experience
                    </span>
                    <span className="text-bone-100">~2 Years</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-bone-500">
                      Location
                    </span>
                    <span className="text-bone-100">{settings?.location || 'India'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="editorial-surface flex flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-8">
              <div className="space-y-4 text-base leading-relaxed text-bone-200">
                <p>{settings?.aboutBio || IDENTITY_DEFAULTS.summary}</p>
                <p className="text-sm leading-relaxed text-bone-400">
                  {settings?.developmentPhilosophy ||
                    'Clean modular architecture, explicit validation boundaries, secure authentication flows, and responsive interfaces built for long-term maintainability.'}
                </p>
              </div>

              <div className="space-y-4 border-t border-charcoal-700 pt-6">
                <p className="mono-label">Professional Focus Areas</p>
                <div className="flex flex-wrap gap-2">
                  {interests.map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </div>
                {compact && (
                  <div className="pt-2">
                    <Link
                      to="/experience"
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-lime-accent hover:underline"
                    >
                      Inspect Career Timeline &amp; Technical Stack{' '}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
