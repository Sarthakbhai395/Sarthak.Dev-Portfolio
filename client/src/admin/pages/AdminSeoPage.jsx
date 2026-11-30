import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { AdminInput, AdminSelect, AdminTextarea } from '@/admin/components/AdminFieldHelpers';

const PAGE_KEYS = ['home', 'about', 'projects', 'experience', 'resume', 'contact'];

export default function AdminSeoPage() {
  const dispatch = useDispatch();
  const [docs, setDocs] = useState([]);
  const [activeKey, setActiveKey] = useState('home');
  const [form, setForm] = useState({
    title: '',
    description: '',
    canonicalPath: '/',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    twitterCard: 'summary_large_image',
    noIndex: false,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const list = await portfolioApi.adminGetAllSeo();
    setDocs(list || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const found = docs.find((d) => d.pageKey === activeKey);
    if (found) {
      setForm({
        title: found.title || '',
        description: found.description || '',
        canonicalPath: found.canonicalPath || `/${activeKey === 'home' ? '' : activeKey}`,
        ogTitle: found.ogTitle || '',
        ogDescription: found.ogDescription || '',
        ogImage: found.ogImage || '',
        twitterCard: found.twitterCard || 'summary_large_image',
        noIndex: Boolean(found.noIndex),
      });
    } else {
      setForm({
        title: '',
        description: '',
        canonicalPath: `/${activeKey === 'home' ? '' : activeKey}`,
        ogTitle: '',
        ogDescription: '',
        ogImage: '',
        twitterCard: 'summary_large_image',
        noIndex: false,
      });
    }
  }, [activeKey, docs]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.adminUpdateSeo(activeKey, form);
      dispatch(pushToast({ variant: 'success', title: `SEO updated for /${activeKey}` }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Save failed', message: extractErrorMessage(err) }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Search Engine Optimization</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">SEO Metadata Manager</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {PAGE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveKey(key)}
            className={`rounded-[2px] border px-3.5 py-1.5 font-mono text-xs uppercase ${
              activeKey === key
                ? 'border-lime-accent bg-lime-accent text-charcoal-950 font-semibold'
                : 'border-charcoal-700 text-bone-300 hover:border-charcoal-500'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="editorial-surface space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            id="seo-title"
            label="Page Title"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <AdminInput
            id="seo-canonical"
            label="Canonical Path"
            value={form.canonicalPath}
            onChange={(e) => setForm((f) => ({ ...f, canonicalPath: e.target.value }))}
          />
        </div>

        <AdminTextarea
          id="seo-desc"
          label="Meta Description"
          required
          rows={2}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            id="seo-og-title"
            label="Open Graph Title (optional)"
            value={form.ogTitle}
            onChange={(e) => setForm((f) => ({ ...f, ogTitle: e.target.value }))}
          />
          <AdminInput
            id="seo-og-image"
            label="Open Graph Image URL (optional)"
            value={form.ogImage}
            onChange={(e) => setForm((f) => ({ ...f, ogImage: e.target.value }))}
          />
        </div>

        <AdminTextarea
          id="seo-og-desc"
          label="Open Graph Description (optional)"
          rows={2}
          value={form.ogDescription}
          onChange={(e) => setForm((f) => ({ ...f, ogDescription: e.target.value }))}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSelect
            id="seo-twitter"
            label="Twitter Card"
            value={form.twitterCard}
            onChange={(e) => setForm((f) => ({ ...f, twitterCard: e.target.value }))}
            options={[
              { value: 'summary_large_image', label: 'Summary Large Image' },
              { value: 'summary', label: 'Summary' },
            ]}
          />
          <label className="flex items-center gap-2 pt-6 text-sm text-bone-200">
            <input
              type="checkbox"
              checked={form.noIndex}
              onChange={(e) => setForm((f) => ({ ...f, noIndex: e.target.checked }))}
              className="h-4 w-4 accent-[#C8FF29]"
            />
            Set noindex, nofollow
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save SEO Metadata'}
          </Button>
        </div>
      </form>
    </div>
  );
}

