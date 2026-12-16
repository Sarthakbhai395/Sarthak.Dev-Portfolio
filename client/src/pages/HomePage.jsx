import { useSelector } from 'react-redux';
import { HeroSection } from '@/components/sections/HeroSection';
import { MobileHomeView } from '@/components/sections/MobileHomeView';
import { AboutSummarySection } from '@/components/sections/AboutSummarySection';
import { FeaturedProjectsSection } from '@/components/sections/FeaturedProjectsSection';
import { ExperienceTimelineSection } from '@/components/sections/ExperienceTimelineSection';
import { SkillsMatrixSection } from '@/components/sections/SkillsMatrixSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { SeoHead } from '@/components/seo/SeoHead';
import { usePageSeo } from '@/hooks/usePageSeo';
import { usePortfolioBootstrap } from '@/hooks/usePortfolioBootstrap';

export default function HomePage() {
  const { reload } = usePortfolioBootstrap();
  const { settings, projects, experience, skills, services, testimonials, status, error } =
    useSelector((state) => state.portfolio);

  const seo = usePageSeo('home', {
    title: 'Sarthak Bhatnagar — Full Stack Developer | MERN & MEAN',
    description:
      'Portfolio of Sarthak Bhatnagar, Full Stack Developer with ~2 years of experience building MERN & MEAN web applications, REST APIs, and scalable backend services.',
  });

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: settings?.fullName || 'Sarthak Bhatnagar',
    jobTitle: settings?.professionalTitle || 'Full Stack Developer | MERN & MEAN',
    description: settings?.introSummary,
    url: import.meta.env.VITE_SITE_URL || undefined,
    sameAs: [settings?.socialLinks?.github, settings?.socialLinks?.linkedin].filter(Boolean),
  };

  return (
    <div>
      <SeoHead
        title={seo.title}
        description={seo.description}
        ogTitle={seo.ogTitle}
        ogDescription={seo.ogDescription}
        ogImage={seo.ogImage}
        structuredData={personSchema}
      />

      {status === 'loading' && (
        <div className="container-editorial">
          <SectionSkeleton rows={3} />
        </div>
      )}

      {status === 'failed' && (
        <div className="container-editorial py-8">
          <ErrorState
            title="Could not load dynamic portfolio sections"
            message={error}
            onRetry={reload}
          />
        </div>
      )}

      <div className="md:hidden">
        <MobileHomeView settings={settings} projects={projects} skills={skills} />
      </div>

      <div className="hidden md:block">
        <HeroSection settings={settings} />
        <AboutSummarySection settings={settings} compact />
        <FeaturedProjectsSection projects={projects} />
        <ExperienceTimelineSection experience={experience} />
        <SkillsMatrixSection skills={skills} />
        <ServicesSection services={services} />
        <ProcessSection settings={settings} />
        <TestimonialsSection testimonials={testimonials} />
        <ContactSection settings={settings} />
      </div>
    </div>
  );
}
