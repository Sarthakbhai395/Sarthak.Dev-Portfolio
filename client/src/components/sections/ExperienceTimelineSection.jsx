import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, Calendar, MapPin } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import {
  AnimatedTimelineRail,
  SpotlightCard,
  StaggerGrid,
  StaggerItem,
  TimelinePulseNode,
} from '@/animations/motionPrimitives';
import { resolveAssetUrl } from '@/utils/formatters';
import { useMotionPreference } from '@/hooks/useMotionPreference';

function resolveOrganizationImage(item) {
  const configured = resolveAssetUrl(item?.organizationImage?.url);
  if (configured) {
    return {
      url: configured,
      alt: item.organizationImage?.alt || `${item.company} logo`,
    };
  }

  const name = (item?.company || '').toLowerCase();
  if (name.includes('dream flute')) {
    return {
      url: '/organizations/dreamflute-production.jpg',
      alt: `${item.company} logo`,
    };
  }
  if (name.includes('9pages') || name.includes('nine pages')) {
    return {
      url: '/organizations/ninepages-tech.png',
      alt: `${item.company} logo`,
    };
  }
  return null;
}

export function ExperienceTimelineSection({ experience = [], showLink = true }) {
  const { reducedMotion } = useMotionPreference();

  return (
    <section id="experience" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="03"
          eyebrow="Work Experience"
          title="Professional timeline."
          description="Approximately two years of industry experience across full-stack web engineering roles."
          action={
            showLink ? (
              <Button to="/experience" variant="secondary" size="sm" className="w-full sm:w-auto">
                Full Experience &amp; Skills <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : null
          }
        />

        {experience.length === 0 ? (
          <div className="editorial-surface p-6 text-sm text-bone-400 sm:p-8">
            Experience entries can be configured in the{' '}
            <Link to="/admin/experience" className="text-lime-accent hover:underline">
              Admin CMS
            </Link>
            .
          </div>
        ) : (
          <div className="relative sm:pl-12 lg:pl-14">
            <AnimatedTimelineRail />

            <StaggerGrid className="space-y-6 sm:space-y-8">
              {experience.map((item, idx) => {
                const orderLabel = String(idx + 1).padStart(2, '0');
                const orgImg = resolveOrganizationImage(item);

                return (
                  <StaggerItem key={item._id || `${item.company}-${idx}`} className="relative">
                    {/* Floating milestone node aligned on tablet & desktop rail */}
                    <div className="absolute -left-12 top-7 hidden sm:flex lg:-left-14">
                      <TimelinePulseNode indexLabel={orderLabel} />
                    </div>

                    <SpotlightCard>
                      <article className="editorial-surface grid grid-cols-1 gap-5 border-l-2 border-l-lime-accent/65 p-4 transition-colors duration-300 hover:border-lime-accent/50 sm:gap-8 sm:border-l sm:border-l-charcoal-700 sm:p-6 md:grid-cols-12 lg:p-8">
                        <div className="flex min-w-0 flex-col justify-between gap-4 border-b border-charcoal-700 pb-4 sm:gap-5 md:col-span-5 md:border-r md:border-b-0 md:border-charcoal-700 md:pb-0 md:pr-6 lg:col-span-4">
                          <div className="space-y-4">
                            <div className="inline-flex flex-wrap items-center gap-2 rounded-[2px] border border-charcoal-700 bg-charcoal-950/90 px-2.5 py-1 font-mono text-[11px] text-lime-accent">
                              <Calendar className="h-3 w-3 shrink-0" />
                              <span>{orderLabel} /</span>
                              <span>
                                {item.startDateLabel} — {item.endDateLabel}
                              </span>
                            </div>

                            {/* Company / Organization Image Showcase */}
                            <motion.div
                              whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                              className="flex items-center gap-3"
                            >
                              {orgImg ? (
                                <div className="flex h-16 w-full max-w-[220px] items-center justify-center overflow-hidden rounded-[3px] border border-charcoal-600/80 bg-white px-3.5 py-2 shadow-sm transition-shadow duration-300 group-hover/spotlight:shadow-[0_0_24px_rgba(213,244,91,0.12)] sm:h-[70px]">
                                  <img
                                    src={orgImg.url}
                                    alt={orgImg.alt}
                                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover/spotlight:scale-[1.03]"
                                    loading="lazy"
                                  />
                                </div>
                              ) : (
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[3px] border border-lime-accent/35 bg-charcoal-950 text-lime-accent">
                                  <Building2 className="h-6 w-6" />
                                </div>
                              )}
                            </motion.div>

                            <div className="space-y-1">
                              <h3 className="font-display text-lg font-semibold text-bone-100 sm:text-xl">
                                {item.company}
                              </h3>
                              <p className="text-sm font-medium text-lime-accent/90">{item.role}</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-charcoal-800 pt-3 font-mono text-xs text-bone-400">
                            {item.employmentType && (
                              <span className="rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-2 py-0.5 text-[11px] text-bone-300">
                                {item.employmentType}
                              </span>
                            )}
                            {item.location && (
                              <span className="inline-flex items-center gap-1 text-bone-400">
                                <MapPin className="h-3 w-3 text-lime-accent/80" />
                                {item.location}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="min-w-0 space-y-5 md:col-span-7 lg:col-span-8">
                          {item.summary && (
                            <p className="text-sm leading-relaxed text-bone-300 sm:text-[15px]">
                              {item.summary}
                            </p>
                          )}

                          {item.responsibilities?.length > 0 && (
                            <div className="space-y-2">
                              <p className="mono-label">Responsibilities</p>
                              <ul className="space-y-1.5 text-sm text-bone-300">
                                {item.responsibilities.map((resp, rIdx) => (
                                  <li key={rIdx} className="flex items-start gap-2.5">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-accent" />
                                    <span>{resp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.achievements?.length > 0 && (
                            <div className="space-y-2">
                              <p className="mono-label">Verified Achievements</p>
                              <ul className="space-y-1.5 text-sm text-bone-300">
                                {item.achievements.map((ach, aIdx) => (
                                  <li key={aIdx} className="flex items-start gap-2.5">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-accent" />
                                    <span>{ach}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.relatedProjects?.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="mono-label">Related Projects</p>
                              <p className="font-mono text-xs text-bone-200">
                                {item.relatedProjects.join(' · ')}
                              </p>
                            </div>
                          )}

                          {item.technologies?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {item.technologies.map((tech) => (
                                <Tag key={tech}>{tech}</Tag>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    </SpotlightCard>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        )}
      </div>
    </section>
  );
}
