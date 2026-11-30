import { useSelector } from 'react-redux';
import { SeoHead } from '@/components/seo/SeoHead';
import { usePageSeo } from '@/hooks/usePageSeo';
import { ContactSection } from '@/components/sections/ContactSection';

export default function ContactPage() {
  const { settings } = useSelector((state) => state.portfolio);
  const seo = usePageSeo('contact', {
    title: 'Contact',
    description:
      'Get in touch with Sarthak Bhatnagar for full-stack development opportunities or technical project inquiries.',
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
      <ContactSection settings={settings} />
    </div>
  );
}

