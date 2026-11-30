import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { invalidatePortfolio } from '@/store/slices/portfolioSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { AdminInput, AdminSelect, AdminTextarea } from '@/admin/components/AdminFieldHelpers';
import { splitLines } from '@/utils/formatters';

const EMPTY_SVC = {
  title: '',
  slug: '',
  summary: '',
  deliverablesText: '',
  displayOrder: 1,
  status: 'published',
};

export default function AdminServicesPage() {
  const dispatch = useDispatch();
  const [services, setServices] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_SVC });

  const load = useCallback(async () => {
    const data = await portfolioApi.adminGetServices();
    setServices(data || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: form.title.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim().toLowerCase() } : {}),
        summary: form.summary.trim(),
        deliverables: splitLines(form.deliverablesText),
        displayOrder: Number(form.displayOrder) || 0,
        status: form.status,
      };
      if (editingId) {
        await portfolioApi.adminUpdateService(editingId, payload);
      } else {
        await portfolioApi.adminCreateService(payload);
      }
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: 'Service saved' }));
      setShowForm(false);
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Error', message: extractErrorMessage(err) }));
    }
  };

  const handleDelete = async (id) => {
    await portfolioApi.adminDeleteService(id);
    dispatch(invalidatePortfolio());
    dispatch(pushToast({ variant: 'info', title: 'Service deleted' }));
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="mono-label">Offerings</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Professional Services</h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setEditingId(null);
            setForm({ ...EMPTY_SVC });
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="editorial-surface space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminInput
              id="svc-title"
              label="Title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <AdminInput
              id="svc-slug"
              label="Slug (optional)"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            />
            <AdminSelect
              id="svc-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              options={[
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
          </div>
          <AdminTextarea
            id="svc-summary"
            label="Summary"
            required
            rows={2}
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
          />
          <AdminTextarea
            id="svc-deliv"
            label="Deliverables (one per line)"
            rows={3}
            value={form.deliverablesText}
            onChange={(e) => setForm((f) => ({ ...f, deliverablesText: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Service
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {services.map((svc) => (
          <div key={svc._id} className="editorial-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold text-bone-100">{svc.title}</h2>
                <Tag accent={svc.status === 'published'}>{svc.status}</Tag>
              </div>
              <p className="text-xs text-bone-400">{svc.summary}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingId(svc._id);
                  setForm({
                    title: svc.title || '',
                    slug: svc.slug || '',
                    summary: svc.summary || '',
                    deliverablesText: (svc.deliverables || []).join('\n'),
                    displayOrder: svc.displayOrder ?? 1,
                    status: svc.status || 'published',
                  });
                  setShowForm(true);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleDelete(svc._id)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

