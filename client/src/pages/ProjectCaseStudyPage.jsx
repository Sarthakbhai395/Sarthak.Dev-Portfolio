 import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Expand, Github } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { ImageLightbox } from '@/components/projects/ImageLightbox';
import { ProjectPreviewGraphic } from '@/components/projects/ProjectPreviewGraphic';
import { SeoHead } from '@/components/seo/SeoHead';
import { isSafeHttpUrl, resolveAssetUrl } from '@/utils/formatters';

function CaseStudyBlock({ index, title, content, items }) {
  if (!content && (!items || items.length === 0)) return null;
  return (
    <section className="grid grid-cols-1 gap-4 py-8 hairline-t md:grid-cols-12">
      <div className="min-w-0 md:col-span-4">
        <span className="font-mono text-xs text-lime-accent">{index} /</span>
        <h2 className="mt-1 font-display text-xl font-semibold text-bone-100">{title}</h2>
      </div>
      <div className="min-w-0 space-y-3 md:col-span-8">
        {content && <p className="whitespace-pre-line break-words text-base leading-relaxed text-bone-300">{content}</p>}
        {items?.length > 0 && (
          <ul className="space-y-2 text-sm text-bone-300">
            {items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 bg-lime-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function ProjectCaseStudyPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await portfolioApi.getProjectBySlug(slug);
      setProject(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Project case study could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  if (loading) {
    return (
      <div className="container-editorial py-16">
        <SectionSkeleton rows={3} />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container-editorial space-y-6 py-20">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 font-mono text-xs text-bone-300 hover:text-lime-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>
        <ErrorState
          title="Case study not found"
          message={error || 'The requested project may have been moved or unpublished.'}
          onRetry={loadProject}
        />
      </div>
    );
  }

  const galleryImages = [
    ...(project.thumbnail?.url ? [{ ...project.thumbnail, caption: project.title }] : []),
    ...(project.gallery || []),
  ].filter((img) => Boolean(img?.url));

  const hasLiveUrl = isSafeHttpUrl(project.liveUrl);
  const hasRepoUrl = isSafeHttpUrl(project.repoUrl);

  const caseStudySchema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.shortDescription || project.overview,
    url: hasLiveUrl ? project.liveUrl : undefined,
    author: {
      '@type': 'Person',
      name: 'Sarthak Bhatnagar',
    },
  };

  return (
    <article className="py-14 sm:py-20">
      <SeoHead
        title={`${project.title} — Case Study`}
        description={project.shortDescription || project.overview}
        ogImage={project.thumbnail?.url}
        structuredData={caseStudySchema}
      />

      <div className="container-editorial space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-bone-400 hover:text-lime-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Projects
          </Link>
          <div className="flex items-center gap-2">
            {project.featured && <Tag accent>Featured Project</Tag>}
            {project.category && <Tag>{project.category}</Tag>}
          </div>
        </div>

        <header className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-12">
          <div className="min-w-0 space-y-5 md:col-span-7 lg:col-span-8">
            <h1 className="font-display text-editorial-h1 font-semibold text-bone-50">
              {project.title}
            </h1>
            <p className="text-lg leading-relaxed text-bone-300">
              {project.shortDescription || project.overview}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {hasLiveUrl && (
                <Button href={project.liveUrl} target="_blank" rel="noopener noreferrer" variant="primary">
                  Visit Live Site <ArrowUpRight className="h-4 w-4" />
                </Button>
              )}
              {hasRepoUrl && (
                <Button href={project.repoUrl} target="_blank" rel="noopener noreferrer" variant="secondary">
                  <Github className="h-4 w-4" />
                  Source Repository
                </Button>
              )}
            </div>
          </div>

          <aside className="editorial-surface min-w-0 space-y-4 p-5 sm:p-6 md:col-span-5 lg:col-span-4">
            {(project.role || project.developmentPeriod) && (
              <div className="grid grid-cols-1 gap-3 border-b border-charcoal-700 pb-4 sm:grid-cols-2">
                {project.role && (
                  <div>
                    <p className="mono-label">Role</p>
                    <p className="mt-1 text-xs font-medium text-bone-100">{project.role}</p>
                  </div>
                )}
                {project.developmentPeriod && (
                  <div>
                    <p className="mono-label">Period</p>
                    <p className="mt-1 font-mono text-xs text-bone-200">
                      {project.developmentPeriod}
                    </p>
                  </div>
                )}
              </div>
            )}
            <p className="mono-label">Technology Stack</p>
            <div className="flex flex-wrap gap-1.5">
              {(project.techStack || []).map((tech) => (
                <Tag key={tech}>{tech}</Tag>
              ))}
            </div>
            {hasLiveUrl && (
              <div className="border-t border-charcoal-700 pt-4">
                <p className="mono-label">Production URL</p>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block truncate font-mono text-xs text-lime-accent hover:underline"
                >
                  {project.liveUrl}
                </a>
              </div>
            )}
          </aside>
        </header>

        <div className="overflow-hidden border border-charcoal-700 bg-charcoal-900">
          {project.thumbnail?.url ? (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="group relative block w-full text-left"
              aria-label="Inspect full-screen project screenshot"
            >
              <img
                src={resolveAssetUrl(project.thumbnail.url)}
                alt={project.thumbnail.alt || `${project.title} preview`}
                className="max-h-[260px] w-full object-cover object-top sm:max-h-[380px] lg:max-h-[480px]"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-[2px] border border-charcoal-600 bg-charcoal-950/90 px-3 py-1.5 font-mono text-xs text-bone-100 opacity-90 group-hover:border-lime-accent group-hover:text-lime-accent">
                <Expand className="h-3.5 w-3.5" /> Inspect
              </span>
            </button>
          ) : (
            <div className="h-64 sm:h-80">
              <ProjectPreviewGraphic
                title={project.title}
                category={project.category}
                liveUrl={project.liveUrl}
                index="CS"
              />
            </div>
          )}
        </div>

        <div>
          <CaseStudyBlock index="01" title="Overview" content={project.overview} />
          <CaseStudyBlock index="02" title="Problem Statement" content={project.problemStatement} />
          <CaseStudyBlock index="03" title="Solution" content={project.solution} />
          <CaseStudyBlock index="04" title="My Contribution" content={project.contribution} />
          <CaseStudyBlock index="05" title="Responsibilities" items={project.responsibilities} />
          <CaseStudyBlock index="06" title="Key Features" items={project.features} />
          <CaseStudyBlock index="07" title="Technical Challenges" content={project.challenges} />
          <CaseStudyBlock index="08" title="Verified Results" content={project.verifiedResults} />
        </div>

        {galleryImages.length > 0 && (
          <section className="space-y-6 pt-8 hairline-t">
            <div>
              <span className="font-mono text-xs text-lime-accent">09 /</span>
              <h2 className="mt-1 font-display text-xl font-semibold text-bone-100">
                Screenshots &amp; Visual Gallery
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group overflow-hidden border border-charcoal-700 bg-charcoal-900 text-left hover:border-lime-accent"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={resolveAssetUrl(img.url)}
                      alt={img.alt || `${project.title} screenshot ${idx + 1}`}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  {img.caption && (
                    <p className="px-3.5 py-2.5 font-mono text-xs text-bone-300">{img.caption}</p>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <ImageLightbox
        images={galleryImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </article>
  );
}

