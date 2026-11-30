import { useSelector } from 'react-redux';
import { SeoHead } from '@/components/seo/SeoHead';
import { usePageSeo } from '@/hooks/usePageSeo';
import { AboutSummarySection } from '@/components/sections/AboutSummarySection';
import { ExperienceTimelineSection } from '@/components/sections/ExperienceTimelineSection';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { Button } from '@/components/ui/Button';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const { settings, experience } = useSelector((state) => state.portfolio);
  const seo = usePageSeo('about', {
    title: 'About',
    description:
      'Background, engineering philosophy, and career timeline of Sarthak Bhatnagar, Full Stack Developer (MERN & MEAN).',
  });

  return (
    <div>
      <SeoHead
        title={seo.title}
        description={seo.description}
        ogTitle={seo.ogTitle}
        ogDescription={seo.ogDescription}
        ogImage={seo.ogImage}
      />

      <section className="py-14 sm:py-20">
        <div className="container-editorial space-y-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent">
            02 / About &amp; Philosophy
          </span>
          <h1 className="max-w-4xl font-display text-editorial-h1 font-semibold text-bone-50">
            Building maintainable full-stack applications from schema to interface.
          </h1>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button to="/projects" variant="primary" size="md">
              Explore Projects <ArrowRight className="h-4 w-4" />
            </Button>
            <Button to="/contact" variant="secondary" size="md">
              Get in Touch
            </Button>
          </div>
        </div>
      </section>

      <AboutSummarySection settings={settings} compact={false} />
      <ExperienceTimelineSection experience={experience} showLink={false} />
      <ProcessSection settings={settings} />
    </div>
  );
}

