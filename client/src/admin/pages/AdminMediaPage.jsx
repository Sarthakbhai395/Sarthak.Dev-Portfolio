import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Copy, Trash2, Upload } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { resolveAssetUrl } from '@/utils/formatters';

export default function AdminMediaPage() {
  const dispatch = useDispatch();
  const [assets, setAssets] = useState([]);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const data = await portfolioApi.adminGetMedia();
    setAssets((data || []).filter((a) => a.resourceType === 'image'));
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
      fd.append('alt', altText.trim() || file.name);
      await portfolioApi.adminUploadMedia(fd);
      setAltText('');
      dispatch(pushToast({ variant: 'success', title: 'Image uploaded' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Upload failed', message: extractErrorMessage(err) }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCopy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      dispatch(pushToast({ variant: 'success', title: 'URL copied', message: url }));
    } catch {
      dispatch(pushToast({ variant: 'info', title: 'Asset URL', message: url }));
    }
  };

  const handleDelete = async (id) => {
    try {
      await portfolioApi.adminDeleteMedia(id);
      dispatch(pushToast({ variant: 'info', title: 'Image deleted' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Delete failed', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Cloudinary &amp; Local Storage</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Media Library</h1>
      </div>

      <div className="editorial-surface flex flex-col gap-4 p-6 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <label htmlFor="media-alt" className="block font-mono text-[11px] uppercase tracking-wider text-bone-400">
            Alt Description (before selecting file)
          </label>
          <input
            id="media-alt"
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Descriptive alt text for accessibility"
            className="h-10 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3 text-sm text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
          />
        </div>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[2px] border border-lime-accent bg-lime-accent px-4 text-xs font-semibold text-charcoal-950 hover:bg-lime-hover">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Image (PNG/JPEG/WebP)'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      {assets.length === 0 ? (
        <div className="editorial-surface p-8 text-sm text-bone-400">
          No uploaded images yet. Upload project screenshots or profile portraits above.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div key={asset._id} className="editorial-surface overflow-hidden">
              <div className="aspect-[16/10] bg-charcoal-950">
                <img
                  src={resolveAssetUrl(asset.url)}
                  alt={asset.alt || asset.filename}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs text-bone-300">{asset.filename}</span>
                  <Tag>{asset.provider}</Tag>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handleCopy(asset.url)}>
                    <Copy className="h-3.5 w-3.5" /> Copy URL
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(asset._id)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

