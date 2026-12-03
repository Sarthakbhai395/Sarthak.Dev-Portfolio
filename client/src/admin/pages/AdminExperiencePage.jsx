import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { invalidatePortfolio } from '@/store/slices/portfolioSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { AdminInput, AdminSelect, AdminTextarea } from '@/admin/components/AdminFieldHelpers';
import { splitCommas, splitLines } from '@/utils/formatters';

const EMPTY_EXP = {
  company: '',
  organizationImageUrl: '',
  organizationImageAlt: '',
  role: 'Full Stack Developer',
  location: 'India',
  startDateLabel: '',
  endDateLabel: '',
  displayOrder: 1,
  summary: '',
  responsibilitiesText: '',
  technologiesText: '',
  contributionsText: '',
  achievementsText: '',
  relatedProjectsText: '',
  status: 'published',
};

export default function AdminExperiencePage() {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_EXP });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await portfolioApi.adminGetExperience();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_EXP });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      company: item.company || '',
      organizationImageUrl: item.organizationImage?.url || '',
      organizationImageAlt: item.organizationImage?.alt || '',
      role: item.role || '',
      location: item.location || '',
      startDateLabel: item.startDateLabel || '',
      endDateLabel: item.endDateLabel || '',
      displayOrder: item.displayOrder ?? 1,
      summary: item.summary || '',
      responsibilitiesText: (item.responsibilities || []).join('\n'),
      technologiesText: (item.technologies || []).join(', '),
      contributionsText: (item.contributions || []).join('\n'),
      achievementsText: (item.achievements || []).join('\n'),
      relatedProjectsText: (item.relatedProjects || []).join(', '),
      status: item.status || 'published',
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        company: form.company.trim(),
        organizationImage: {
          url: form.organizationImageUrl.trim(),
          publicId: '',
          alt: form.organizationImageAlt.trim(),
        },
        role: form.role.trim(),
        location: form.location.trim(),
        startDateLabel: form.startDateLabel.trim(),
        endDateLabel: form.endDateLabel.trim(),
        displayOrder: Number(form.displayOrder) || 0,
        summary: form.summary.trim(),
        responsibilities: splitLines(form.responsibilitiesText),
        technologies: splitCommas(form.technologiesText),
        contributions: splitLines(form.contributionsText),
        achievements: splitLines(form.achievementsText),
        relatedProjects: splitCommas(form.relatedProjectsText),
        status: form.status,
      };
      if (editingId) {
        await portfolioApi.adminUpdateExperience(editingId, payload);
      } else {
        await portfolioApi.adminCreateExperience(payload);
      }
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: 'Experience saved' }));
      setShowForm(false);
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Save failed', message: extractErrorMessage(err) }));
    }
  };

  const handleDelete = async (id) => {
    try {
      await portfolioApi.adminDeleteExperience(id);
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'info', title: 'Experience removed' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Delete failed', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="mono-label">Employment History</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Work Experience</h1>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Role
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="editorial-surface space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              id="exp-company"
              label="Organization"
              required
              value={form.company}
              onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            />
            <AdminInput
              id="exp-role"
              label="Job Title"
              required
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              id="exp-org-img"
              label="Company Logo / Image URL"
              placeholder="/organizations/dreamflute-production.jpg"
              value={form.organizationImageUrl}
              onChange={(e) => setForm((f) => ({ ...f, organizationImageUrl: e.target.value }))}
            />
            <AdminInput
              id="exp-org-alt"
              label="Company Image Alt Text"
              placeholder="Company logo"
              value={form.organizationImageAlt}
              onChange={(e) => setForm((f) => ({ ...f, organizationImageAlt: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <AdminInput
              id="exp-start"
              label="Start Date"
              required
              value={form.startDateLabel}
              onChange={(e) => setForm((f) => ({ ...f, startDateLabel: e.target.value }))}
            />
            <AdminInput
              id="exp-end"
              label="End Date"
              required
              value={form.endDateLabel}
              onChange={(e) => setForm((f) => ({ ...f, endDateLabel: e.target.value }))}
            />
            <AdminInput
              id="exp-order"
              label="Display Order"
              type="number"
              value={form.displayOrder}
              onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
            />
            <AdminSelect
              id="exp-status"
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
            id="exp-summary"
            label="Summary"
            rows={2}
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminTextarea
              id="exp-resp"
              label="Responsibilities (one per line)"
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm((f) => ({ ...f, responsibilitiesText: e.target.value }))}
            />
            <AdminTextarea
              id="exp-contrib"
              label="Contributions (one per line)"
              rows={3}
              value={form.contributionsText}
              onChange={(e) => setForm((f) => ({ ...f, contributionsText: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminTextarea
              id="exp-ach"
              label="Achievements (one per line)"
              rows={2}
              value={form.achievementsText}
              onChange={(e) => setForm((f) => ({ ...f, achievementsText: e.target.value }))}
            />
            <AdminInput
              id="exp-rel"
              label="Related Projects (comma-separated)"
              value={form.relatedProjectsText}
              onChange={(e) => setForm((f) => ({ ...f, relatedProjectsText: e.target.value }))}
            />
          </div>
          <AdminInput
            id="exp-tech"
            label="Technologies (comma-separated)"
            value={form.technologiesText}
            onChange={(e) => setForm((f) => ({ ...f, technologiesText: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Experience
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <SectionSkeleton rows={2} />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="editorial-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-semibold text-bone-100">{item.company}</h2>
                  <Tag accent={item.status === 'published'}>{item.status}</Tag>
                </div>
                <p className="text-sm text-bone-300">{item.role}</p>
                <p className="font-mono text-xs text-bone-500">
                  {item.startDateLabel} — {item.endDateLabel}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(item)}>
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

