import { useSelector } from 'react-redux';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { SeoHead } from '@/components/seo/SeoHead';
import { usePageSeo } from '@/hooks/usePageSeo';
import { Button } from '@/components/ui/Button';
import { portfolioApi } from '@/services/portfolioApi';
import { IDENTITY_DEFAULTS } from '@/constants/portfolio';
import { formatDateShort, resolveAssetUrl } from '@/utils/formatters';

export default function ResumePage() {
  const { settings, experience } = useSelector((state) => state.portfolio);
  const seo = usePageSeo('resume', {
    title: 'Resume',
    description:
      'View and download the latest resume of Sarthak Bhatnagar, Full Stack Developer (MERN & MEAN).',
  });

  const baseResumeUrl = resolveAssetUrl(settings?.resume?.url) || '/sarthak-bhatnagar-resume.pdf';
  const versionTag = settings?.resume?.updatedAt
    ? new Date(settings.resume.updatedAt).getTime()
    : null;
  const resumeUrl =
    baseResumeUrl && versionTag && baseResumeUrl.startsWith('/')
      ? `${baseResumeUrl}?v=${versionTag}`
      : baseResumeUrl;
  const downloadEndpoint = portfolioApi.getResumeDownloadUrl();
  const downloadFilename = settings?.resume?.filename || 'Sarthak-Bhatnagar-Resume.pdf';

  const handleDownloadClick = () => {
    portfolioApi.trackEvent({ eventType: 'resume_download', path: '/resume' });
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

      <div className="container-editorial space-y-8 sm:space-y-10">
        <div className="flex flex-col gap-5 pb-7 hairline-b md:flex-row md:items-end md:justify-between sm:gap-6 sm:pb-8">
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-lime-accent">
              04 / Curriculum Vitae
            </span>
            <h1 className="font-display text-editorial-h1 font-semibold text-bone-50">Resume</h1>
            <p className="max-w-2xl text-base text-bone-400">
              Preview the current PDF resume below or download a local copy.
              {settings?.resume?.updatedAt && (
                <span className="ml-2 font-mono text-xs text-bone-500">
                  Updated {formatDateShort(settings.resume.updatedAt)}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 sm:gap-3">
            <a
              href={downloadEndpoint}
              download={downloadFilename}
              onClick={handleDownloadClick}
              className="inline-flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-lime-accent bg-lime-accent px-5 text-sm font-semibold text-charcoal-950 transition-colors hover:bg-lime-hover"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
            {resumeUrl && (
              <Button href={resumeUrl} target="_blank" rel="noopener noreferrer" variant="secondary" className="min-h-[44px]">
                Open Raw PDF <ExternalLink className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div className="editorial-surface overflow-hidden">
              {resumeUrl ? (
                <object
                  data={resumeUrl}
                  type="application/pdf"
                  aria-label="Sarthak Bhatnagar Resume PDF Preview"
                  className="h-[440px] w-full bg-charcoal-900 sm:h-[560px] lg:h-[680px]"
                >
                  <iframe
                    title="Sarthak Bhatnagar Resume PDF"
                    src={resumeUrl}
                    className="h-[440px] w-full border-0 sm:h-[560px] lg:h-[680px]"
                  />
                </object>
              ) : (
                <div className="flex h-80 flex-col items-center justify-center gap-3 p-8 text-center">
                  <FileText className="h-8 w-8 text-lime-accent" />
                  <p className="font-display text-lg font-medium text-bone-100">
                    PDF Preview Available via Server Download
                  </p>
                  <p className="max-w-md text-sm text-bone-400">
                    Use the Download PDF button above or configure a resume file in the Admin CMS.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <div className="editorial-surface space-y-4 p-6">
              <p className="mono-label">Profile Snapshot</p>
              <h2 className="font-display text-lg font-semibold text-bone-100">
                {settings?.fullName || IDENTITY_DEFAULTS.fullName}
              </h2>
              <p className="font-mono text-xs text-lime-accent">
                {settings?.professionalTitle || IDENTITY_DEFAULTS.professionalTitle}
              </p>
              <p className="text-sm leading-relaxed text-bone-400">
                {settings?.introSummary || IDENTITY_DEFAULTS.summary}
              </p>
            </div>

            {experience?.length > 0 && (
              <div className="editorial-surface space-y-4 p-6">
                <p className="mono-label">Employment Timeline</p>
                <ul className="space-y-4">
                  {experience.map((exp) => (
                    <li key={exp._id || exp.company} className="border-l border-lime-accent/50 pl-3.5">
                      <p className="font-display text-sm font-medium text-bone-100">{exp.company}</p>
                      <p className="text-xs text-bone-300">{exp.role}</p>
                      <p className="font-mono text-[11px] text-bone-500">
                        {exp.startDateLabel} — {exp.endDateLabel}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

