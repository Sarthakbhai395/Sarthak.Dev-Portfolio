import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import { StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';

export function ExperienceTimelineSection({ experience = [], showLink = true }) {
  return (
    <section id="experience" className="py-16 sm:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="03"
          eyebrow="Work Experience"
          title="Professional timeline."
          description="Approximately two years of industry experience across full-stack web engineering roles."
          action={
            showLink ? (
              <Button to="/experience" variant="secondary" size="sm">
                Full Experience &amp; Skills <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : null
          }
        />

        {experience.length === 0 ? (
          <div className="editorial-surface p-8 text-sm text-bone-400">
            Experience entries can be configured in the{' '}
            <Link to="/admin/experience" className="text-lime-accent hover:underline">
              Admin CMS
            </Link>
            .
          </div>
        ) : (
          <StaggerGrid className="space-y-6">
            {experience.map((item, idx) => (
              <StaggerItem key={item._id || `${item.company}-${idx}`}>
                <article className="editorial-surface grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
                  <div className="space-y-2 lg:col-span-4 lg:border-r lg:border-charcoal-700 lg:pr-6">
                    <div className="flex items-center gap-2 font-mono text-xs text-lime-accent">
                      <span>{String(idx + 1).padStart(2, '0')} /</span>
                      <span>
                        {item.startDateLabel} — {item.endDateLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-bone-100">
                      {item.company}
                    </h3>
                    <p className="text-sm font-medium text-bone-200">{item.role}</p>
                    {item.location && (
                      <p className="font-mono text-xs text-bone-500">{item.location}</p>
                    )}
                  </div>

                  <div className="space-y-5 lg:col-span-8">
                    {item.summary && (
                      <p className="text-sm leading-relaxed text-bone-300">{item.summary}</p>
                    )}

                    {item.responsibilities?.length > 0 && (
                      <div className="space-y-2">
                        <p className="mono-label">Responsibilities</p>
                        <ul className="space-y-1.5 text-sm text-bone-300">
                          {item.responsibilities.map((resp, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-2.5">
                              <span className="mt-2 h-1 w-1 shrink-0 bg-lime-accent" />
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
                              <span className="mt-2 h-1 w-1 shrink-0 bg-lime-accent" />
                              <span>{ach}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.relatedProjects?.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="mono-label">Related Projects</p>
                        <p className="font-mono text-xs text-bone-300">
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
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
