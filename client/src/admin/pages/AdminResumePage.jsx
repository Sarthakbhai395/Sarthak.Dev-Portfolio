import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileText, Upload } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { invalidatePortfolio } from '@/store/slices/portfolioSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { formatDateShort, resolveAssetUrl } from '@/utils/formatters';

export default function AdminResumePage() {
  const dispatch = useDispatch();
  const [resume, setResume] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const s = await portfolioApi.adminGetSettings();
    setResume(s?.resume || null);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await portfolioApi.adminUploadResume(fd);
      setResume(res.resume);
      dispatch(invalidatePortfolio());
      dispatch(
        pushToast({
          variant: 'success',
          title: 'Resume replaced',
          message: 'Public resume PDF has been updated.',
        })
      );
    } catch (err) {
      dispatch(
        pushToast({
          variant: 'error',
          title: 'Resume upload failed',
          message: extractErrorMessage(err),
        })
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const rawPreviewUrl = resolveAssetUrl(resume?.url);
  const previewUrl =
    rawPreviewUrl && resume?.updatedAt && rawPreviewUrl.startsWith('/')
      ? `${rawPreviewUrl}?v=${new Date(resume.updatedAt).getTime()}`
      : rawPreviewUrl;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mono-label">Curriculum Vitae</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">
            Resume PDF Management
          </h1>
        </div>

        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[2px] border border-lime-accent bg-lime-accent px-4 text-xs font-semibold text-charcoal-950 hover:bg-lime-hover">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading PDF...' : 'Replace Resume PDF'}</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      <div className="editorial-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-lime-accent" />
          <div>
            <p className="text-sm font-medium text-bone-100">
              {resume?.filename || 'No resume uploaded'}
            </p>
            <p className="font-mono text-xs text-bone-500">
              {resume?.updatedAt ? `Updated ${formatDateShort(resume.updatedAt)}` : 'PDF document'}
            </p>
          </div>
        </div>
        <a
          href={portfolioApi.getResumeDownloadUrl()}
          download={resume?.filename || 'Sarthak-Bhatnagar-Resume.pdf'}
          className="inline-flex items-center gap-2 rounded-[2px] border border-charcoal-600 px-3.5 py-2 text-xs text-bone-200 hover:border-lime-accent hover:text-lime-accent"
        >
          <Download className="h-3.5 w-3.5" /> Test Download Endpoint
        </a>
      </div>

      {previewUrl && (
        <div className="editorial-surface overflow-hidden">
          <object
            data={previewUrl}
            type="application/pdf"
            aria-label="Current Resume PDF Preview"
            className="h-[600px] w-full bg-charcoal-900"
          >
            <iframe title="Current Resume PDF" src={previewUrl} className="h-[600px] w-full border-0" />
          </object>
        </div>
      )}
    </div>
  );
}

