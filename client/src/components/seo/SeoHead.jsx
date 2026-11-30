import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { resolveAssetUrl } from '@/utils/formatters';

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogTitle,
  ogDescription,
  ogImage,
  twitterCard = 'summary_large_image',
  noIndex = false,
  structuredData,
}) {
  const location = useLocation();
  const siteOrigin =
    import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  const resolvedPath = canonicalPath || location.pathname;
  const canonicalUrl = siteOrigin ? `${siteOrigin.replace(/\/$/, '')}${resolvedPath}` : resolvedPath;

  const fullTitle = title
    ? `${title} | Sarthak Bhatnagar`
    : 'Sarthak Bhatnagar — Full Stack Developer | MERN & MEAN Stack';
  const metaDescription =
    description ||
    'Full Stack Developer specializing in JavaScript, React.js, Angular, Node.js, Express.js, MongoDB, and SQL databases.';

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={ogTitle || fullTitle} />
      <meta property="og:description" content={ogDescription || metaDescription} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      {ogImage && <meta property="og:image" content={resolveAssetUrl(ogImage)} />}

      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={ogTitle || fullTitle} />
      <meta name="twitter:description" content={ogDescription || metaDescription} />
      {ogImage && <meta name="twitter:image" content={resolveAssetUrl(ogImage)} />}

      {structuredData && (
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      )}
    </Helmet>
  );
}

