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

const EMPTY_TESTIMONIAL = {
  authorName: '',
  authorRole: '',
  company: '',
  quote: '',
  featured: false,
  status: 'published',
};

export default function AdminTestimonialsPage() {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_TESTIMONIAL });

  const load = useCallback(async () => {
    const data = await portfolioApi.adminGetTestimonials();
    setItems(data || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        authorName: form.authorName.trim(),
        authorRole: form.authorRole.trim(),
        company: form.company.trim(),
        quote: form.quote.trim(),
        featured: Boolean(form.featured),
        status: form.status,
      };
      if (editingId) {
        await portfolioApi.adminUpdateTestimonial(editingId, payload);
      } else {
        await portfolioApi.adminCreateTestimonial(payload);
      }
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: 'Testimonial saved' }));
      setShowForm(false);
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Error', message: extractErrorMessage(err) }));
    }
  };

  const handleDelete = async (id) => {
    await portfolioApi.adminDeleteTestimonial(id);
    dispatch(invalidatePortfolio());
    dispatch(pushToast({ variant: 'info', title: 'Testimonial removed' }));
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="mono-label">Verified Endorsements</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Testimonials</h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setEditingId(null);
            setForm({ ...EMPTY_TESTIMONIAL });
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="editorial-surface space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminInput
              id="t-name"
              label="Author Name"
              required
              value={form.authorName}
              onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
            />
            <AdminInput
              id="t-role"
              label="Role"
              value={form.authorRole}
              onChange={(e) => setForm((f) => ({ ...f, authorRole: e.target.value }))}
            />
            <AdminInput
              id="t-company"
              label="Company"
              value={form.company}
              onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            />
          </div>
          <AdminTextarea
            id="t-quote"
            label="Verified Quote"
            required
            rows={3}
            value={form.quote}
            onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminSelect
              id="t-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              options={[
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
            <label className="flex items-center gap-2 pt-6 text-sm text-bone-200">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                className="h-4 w-4 accent-[#C8FF29]"
              />
              Featured Endorsement
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Testimonial
            </Button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="editorial-surface p-8 text-sm text-bone-400">
          No testimonials added yet. Add verified client or colleague endorsements here.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="editorial-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-display text-base font-semibold text-bone-100">{item.authorName}</p>
                  <Tag accent={item.status === 'published'}>{item.status}</Tag>
                </div>
                <p className="text-xs text-bone-400">
                  {[item.authorRole, item.company].filter(Boolean).join(' · ')}
                </p>
                <p className="text-sm text-bone-300">“{item.quote}”</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      authorName: item.authorName || '',
                      authorRole: item.authorRole || '',
                      company: item.company || '',
                      quote: item.quote || '',
                      featured: Boolean(item.featured),
                      status: item.status || 'draft',
                    });
                    setShowForm(true);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(item._id)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

