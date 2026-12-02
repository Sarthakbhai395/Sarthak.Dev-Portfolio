import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import { ProjectPreviewGraphic } from '@/components/projects/ProjectPreviewGraphic';
import { InteractiveCard, StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';
import { isSafeHttpUrl, resolveAssetUrl } from '@/utils/formatters';

export function ProjectCard({ project, index = 0 }) {
  const orderLabel = String(index + 1).padStart(2, '0');
  const thumbUrl = resolveAssetUrl(project?.thumbnail?.url);
  const hasLiveUrl = isSafeHttpUrl(project?.liveUrl);
  const hasRepoUrl = isSafeHttpUrl(project?.repoUrl);

  return (
    <StaggerItem className="flex h-full">
      <InteractiveCard className="flex w-full">
        <article className="group flex w-full flex-col justify-between border border-charcoal-700 bg-charcoal-900/70 transition-colors duration-300 hover:border-lime-accent/60">
          <div>
            <Link
              to={`/projects/${project.slug}`}
              className="block aspect-[16/10] w-full overflow-hidden border-b border-charcoal-700 bg-charcoal-950"
            >
              {thumbUrl ? (
                <img
                  src={thumbUrl}
                  alt={project.thumbnail?.alt || `${project.title} preview`}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              ) : (
                <ProjectPreviewGraphic
                  title={project.title}
                  category={project.category}
                  liveUrl={project.liveUrl}
                  index={orderLabel}
                />
              )}
            </Link>

            <div className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-lime-accent">{orderLabel} /</span>
                <div className="flex items-center gap-1.5">
                  {project.featured && <Tag accent>Featured</Tag>}
                  {project.category && <Tag>{project.category}</Tag>}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-bone-100 transition-colors group-hover:text-lime-accent">
                  <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                </h3>
                <p className="line-clamp-3 text-sm leading-relaxed text-bone-400">
                  {project.shortDescription || project.overview}
                </p>
              </div>

              {project.techStack?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="border border-charcoal-700 bg-charcoal-950 px-2 py-0.5 font-mono text-[11px] text-bone-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal-700 px-6 py-4">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-bone-100 transition-colors hover:text-lime-accent"
            >
              Case Study <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-4">
              {hasRepoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-bone-400 hover:text-bone-100"
                >
                  Code <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {hasLiveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-lime-accent hover:underline"
                >
                  Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </article>
      </InteractiveCard>
    </StaggerItem>
  );
}

export function FeaturedProjectsSection({ projects = [] }) {
  const featured = projects.filter((p) => p.featured);
  const displayProjects = (featured.length > 0 ? featured : projects).slice(0, 6);

  return (
    <section id="projects" className="py-16 sm:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="02"
          eyebrow="Selected Work"
          title="Featured production web applications."
          description="Projects delivered across web platforms, storefronts, and full-stack applications—each managed dynamically with detailed case studies."
          action={
            <Button to="/projects" variant="secondary" size="sm">
              All Projects <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          }
        />

        {displayProjects.length === 0 ? (
          <div className="editorial-surface p-8 text-sm text-bone-400">
            No published projects found yet. Publish projects from the{' '}
            <Link to="/admin" className="text-lime-accent hover:underline">
              Admin CMS
            </Link>
            .
          </div>
        ) : (
          <StaggerGrid className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayProjects.map((project, idx) => (
              <ProjectCard key={project._id || project.slug} project={project} index={idx} />
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
