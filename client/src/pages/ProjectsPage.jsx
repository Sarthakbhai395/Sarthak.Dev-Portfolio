import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { ProjectCard } from '@/components/sections/FeaturedProjectsSection';
import { StaggerGrid } from '@/animations/motionPrimitives';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { SeoHead } from '@/components/seo/SeoHead';
import { usePageSeo } from '@/hooks/usePageSeo';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const seo = usePageSeo('projects', {
    title: 'Projects & Case Studies',
    description:
      'Production full-stack projects, web platforms, and engineering case studies built by Sarthak Bhatnagar.',
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 9,
        ...(selectedCategory !== 'All' ? { category: selectedCategory } : {}),
        ...(featuredOnly ? { featured: true } : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      };
      const res = await portfolioApi.getProjects(params);
      const list = res?.data || [];
      setProjects(list);
      setMeta(res?.meta || { total: list.length, page: 1, totalPages: 1 });

      if (res?.categories?.length) {
        setCategories(['All', ...res.categories]);
      } else if (selectedCategory === 'All' && !debouncedSearch && !featuredOnly) {
        const derived = Array.from(new Set(list.map((p) => p.category).filter(Boolean)));
        if (derived.length) setCategories(['All', ...derived]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, featuredOnly, page, selectedCategory]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const hasFilters = useMemo(
    () => selectedCategory !== 'All' || featuredOnly || Boolean(debouncedSearch),
    [debouncedSearch, featuredOnly, selectedCategory]
  );

  const resetFilters = () => {
    setSelectedCategory('All');
    setFeaturedOnly(false);
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
  };

  return (
    <div className="py-14 sm:py-20">
      <SeoHead
        title={seo.title}
        description={seo.description}
        ogTitle={seo.ogTitle}
        ogDescription={seo.ogDescription}
        ogImage={seo.ogImage}
      />

      <div className="container-editorial space-y-10">
        <div className="space-y-4 pb-8 hairline-b">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent">
            01 / Project Directory
          </span>
          <h1 className="font-display text-editorial-h1 font-semibold text-bone-50">
            Selected Projects &amp; Case Studies
          </h1>
          <p className="max-w-2xl text-base text-bone-400">
            Filter by category, search technologies or deliverables, and inspect detailed case studies.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  className={`min-h-[38px] rounded-[2px] border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-lime-accent bg-lime-accent text-charcoal-950 font-semibold'
                      : 'border-charcoal-700 bg-charcoal-900 text-bone-300 hover:border-charcoal-500'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setFeaturedOnly((v) => !v);
                setPage(1);
              }}
              aria-pressed={featuredOnly}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                featuredOnly
                  ? 'border-lime-accent/60 bg-lime-accent/15 text-lime-accent'
                  : 'border-charcoal-700 bg-charcoal-900 text-bone-400 hover:text-bone-100'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Featured Only
            </button>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-500" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search projects or stack..."
              aria-label="Search projects"
              className="h-10 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-900 pl-9 pr-9 text-sm text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-bone-400 hover:text-bone-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <SectionSkeleton rows={3} />
        ) : error ? (
          <ErrorState title="Could not load projects" message={error} onRetry={fetchProjects} />
        ) : projects.length === 0 ? (
          <div className="editorial-surface flex flex-col items-start gap-4 p-10">
            <p className="font-display text-lg font-medium text-bone-100">
              No projects match your current filters.
            </p>
            <p className="text-sm text-bone-400">
              Try clearing your search query or switching to another category.
            </p>
            {hasFilters && (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <StaggerGrid className="grid items-stretch gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {projects.map((project, idx) => (
                <ProjectCard key={project._id || project.slug} project={project} index={idx} />
              ))}
            </StaggerGrid>

            {meta.totalPages > 1 && (
              <div className="flex flex-col items-start justify-between gap-3 pt-6 hairline-t sm:flex-row sm:items-center">
                <span className="font-mono text-xs text-bone-400">
                  Page {meta.page} of {meta.totalPages} ({meta.total} projects)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

