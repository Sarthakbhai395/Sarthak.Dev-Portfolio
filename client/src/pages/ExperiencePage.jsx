import { useSelector } from 'react-redux';
import { SeoHead } from '@/components/seo/SeoHead';
import { usePageSeo } from '@/hooks/usePageSeo';
import { ExperienceTimelineSection } from '@/components/sections/ExperienceTimelineSection';
import { SkillsMatrixSection } from '@/components/sections/SkillsMatrixSection';
import { ServicesSection } from '@/components/sections/ServicesSection';

export default function ExperiencePage() {
  const { experience, skills, services } = useSelector((state) => state.portfolio);
  const seo = usePageSeo('experience', {
    title: 'Experience & Technical Skills',
    description:
      'Career timeline, engineering responsibilities, technical skills across MERN & MEAN stacks, and full-stack capabilities.',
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
        <div className="container-editorial space-y-4">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent">
            03 / Experience &amp; Stack
          </span>
          <h1 className="font-display text-editorial-h1 font-semibold text-bone-50">
            Professional Experience &amp; Technical Skills
          </h1>
          <p className="max-w-2xl text-base text-bone-400">
            Approximately two years of hands-on full-stack development across JavaScript, React.js,
            Angular, Node.js, Express.js, MongoDB, and SQL systems.
          </p>
        </div>
      </section>

      <ExperienceTimelineSection experience={experience} showLink={false} />
      <SkillsMatrixSection skills={skills} />
      <ServicesSection services={services} />
    </div>
  );
}

