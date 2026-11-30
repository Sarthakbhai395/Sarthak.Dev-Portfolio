import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Eye, Plus, RotateCcw, Trash2, Edit3, X } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { invalidatePortfolio } from '@/store/slices/portfolioSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { AdminInput, AdminSelect, AdminTextarea } from '@/admin/components/AdminFieldHelpers';
import { splitCommas, splitLines } from '@/utils/formatters';

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  shortDescription: '',
  category: 'Full Stack',
  featured: false,
  status: 'draft',
  displayOrder: 0,
  overview: '',
  problemStatement: '',
  solution: '',
  contribution: '',
  role: 'Full Stack Developer',
  developmentPeriod: '',
  responsibilitiesText: '',
  techStackText: '',
  featuresText: '',
  challenges: '',
  verifiedResults: '',
  liveUrl: '',
  repoUrl: '',
  thumbnailUrl: '',
  thumbnailAlt: '',
  galleryText: '',
};

function toFormState(project) {
  if (!project) return { ...EMPTY_PROJECT };
  return {
    title: project.title || '',
    slug: project.slug || '',
    shortDescription: project.shortDescription || '',
    category: project.category || 'Full Stack',
    featured: Boolean(project.featured),
    status: project.status || 'draft',
    displayOrder: project.displayOrder ?? 0,
    overview: project.overview || '',
    problemStatement: project.problemStatement || '',
    solution: project.solution || '',
    contribution: project.contribution || '',
    role: project.role || 'Full Stack Developer',
    developmentPeriod: project.developmentPeriod || '',
    responsibilitiesText: (project.responsibilities || []).join('\n'),
    techStackText: (project.techStack || []).join(', '),
    featuresText: (project.features || []).join('\n'),
    challenges: project.challenges || '',
    verifiedResults: project.verifiedResults || '',
    liveUrl: project.liveUrl || '',
    repoUrl: project.repoUrl || '',
    thumbnailUrl: project.thumbnail?.url || '',
    thumbnailAlt: project.thumbnail?.alt || '',
    galleryText: (project.gallery || []).map((g) => g.url).filter(Boolean).join('\n'),
  };
}

export default function AdminProjectsPage() {
  const dispatch = useDispatch();
  const [projects, setProjects] = useState([]);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_PROJECT });
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await portfolioApi.adminGetProjects({ includeDeleted });
      setProjects(res?.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch projects.'));
    } finally {
      setLoading(false);
    }
  }, [includeDeleted]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PROJECT });
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditingId(project._id);
    setForm(toFormState(project));
    setModalOpen(true);
  };

  const handleUploadThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('alt', form.thumbnailAlt || form.title || 'Project thumbnail');
      const asset = await portfolioApi.adminUploadMedia(fd);
      setForm((prev) => ({ ...prev, thumbnailUrl: asset.url }));
      dispatch(pushToast({ variant: 'success', title: 'Thumbnail uploaded', message: asset.url }));
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Upload failed', message: extractErrorMessage(err) }));
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim().toLowerCase() } : {}),
        shortDescription: form.shortDescription.trim(),
        category: form.category.trim(),
        featured: Boolean(form.featured),
        status: form.status,
        displayOrder: Number(form.displayOrder) || 0,
        overview: form.overview.trim(),
        problemStatement: form.problemStatement.trim(),
        solution: form.solution.trim(),
        contribution: form.contribution.trim(),
        role: form.role.trim(),
        developmentPeriod: form.developmentPeriod.trim(),
        responsibilities: splitLines(form.responsibilitiesText),
        techStack: splitCommas(form.techStackText),
        features: splitLines(form.featuresText),
        challenges: form.challenges.trim(),
        verifiedResults: form.verifiedResults.trim(),
        liveUrl: form.liveUrl.trim(),
        repoUrl: form.repoUrl.trim(),
        thumbnail: {
          url: form.thumbnailUrl.trim(),
          alt: form.thumbnailAlt.trim() || `${form.title.trim()} preview`,
        },
        gallery: splitLines(form.galleryText).map((url, idx) => ({
          url,
          alt: `${form.title.trim()} screenshot ${idx + 1}`,
        })),
      };

      if (editingId) {
        await portfolioApi.adminUpdateProject(editingId, payload);
        dispatch(pushToast({ variant: 'success', title: 'Project updated' }));
      } else {
        await portfolioApi.adminCreateProject(payload);
        dispatch(pushToast({ variant: 'success', title: 'Project created' }));
      }

      dispatch(invalidatePortfolio());
      setModalOpen(false);
      await loadProjects();
    } catch (err) {
      dispatch(
        pushToast({
          variant: 'error',
          title: 'Save failed',
          message: extractErrorMessage(err),
        })
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await portfolioApi.adminUpdateProject(project._id, { status: nextStatus });
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: `Project marked ${nextStatus}` }));
      await loadProjects();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Update failed', message: extractErrorMessage(err) }));
    }
  };

  const handleDelete = async (id) => {
    try {
      await portfolioApi.adminDeleteProject(id);
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'info', title: 'Project moved to trash' }));
      await loadProjects();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Delete failed', message: extractErrorMessage(err) }));
    }
  };

  const handleRestore = async (id) => {
    try {
      await portfolioApi.adminRestoreProject(id);
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: 'Project restored' }));
      await loadProjects();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Restore failed', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mono-label">Portfolio Catalog</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Projects &amp; Case Studies</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIncludeDeleted((v) => !v)}
            className={`rounded-[2px] border px-3 py-2 font-mono text-xs ${
              includeDeleted
                ? 'border-lime-accent/50 bg-lime-accent/10 text-lime-accent'
                : 'border-charcoal-700 text-bone-400 hover:text-bone-100'
            }`}
          >
            {includeDeleted ? 'Showing Trash' : 'Show Deleted'}
          </button>
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> New Project
          </Button>
        </div>
      </div>

      {loading ? (
        <SectionSkeleton rows={3} />
      ) : error ? (
        <ErrorState title="Could not load projects" message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <div className="editorial-surface p-8 text-sm text-bone-400">No projects found.</div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p._id}
              className="editorial-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-semibold text-bone-100">{p.title}</h2>
                  <Tag accent={p.status === 'published'}>{p.status}</Tag>
                  {p.featured && <Tag>Featured</Tag>}
                  {p.isDeleted && <Tag>Deleted</Tag>}
                </div>
                <p className="text-xs text-bone-400">{p.shortDescription}</p>
                <p className="font-mono text-[11px] text-bone-500">
                  /{p.slug} · {p.category}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {p.status === 'published' && !p.isDeleted && (
                  <Button to={`/projects/${p.slug}`} variant="ghost" size="sm">
                    <Eye className="h-3.5 w-3.5" /> View
                  </Button>
                )}
                {!p.isDeleted && (
                  <>
                    <Button variant="secondary" size="sm" onClick={() => handleToggleStatus(p)}>
                      {p.status === 'published' ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(p)}>
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(p._id)}>
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  </>
                )}
                {p.isDeleted && (
                  <Button variant="secondary" size="sm" onClick={() => handleRestore(p._id)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Restore
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Project' : 'Create Project'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/85 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-charcoal-600 bg-charcoal-900 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-charcoal-700 pb-4">
              <h2 className="font-display text-xl font-semibold text-bone-50">
                {editingId ? 'Edit Project Case Study' : 'Create Project Case Study'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close project editor"
                className="text-bone-400 hover:text-bone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput
                  id="proj-title"
                  label="Title"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                />
                <AdminInput
                  id="proj-slug"
                  label="Slug (optional, auto-generated)"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="my-project-slug"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <AdminInput
                  id="proj-category"
                  label="Category"
                  required
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                />
                <AdminSelect
                  id="proj-status"
                  label="Status"
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'published', label: 'Published' },
                  ]}
                />
                <AdminInput
                  id="proj-order"
                  label="Display Order"
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-bone-200">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                  className="h-4 w-4 accent-[#C8FF29]"
                />
                Highlight as Featured Project on Home
              </label>

              <AdminTextarea
                id="proj-short"
                label="Short Description"
                required
                rows={2}
                value={form.shortDescription}
                onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput
                  id="proj-live"
                  label="Live Demo URL"
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => setForm((f) => ({ ...f, liveUrl: e.target.value }))}
                  placeholder="https://example.com"
                />
                <AdminInput
                  id="proj-repo"
                  label="GitHub Repo URL (if public)"
                  type="url"
                  value={form.repoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, repoUrl: e.target.value }))}
                  placeholder="https://github.com/..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput
                  id="proj-thumb"
                  label="Thumbnail Image URL"
                  value={form.thumbnailUrl}
                  onChange={(e) => setForm((f) => ({ ...f, thumbnailUrl: e.target.value }))}
                />
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-bone-400">
                    Or Upload Thumbnail (PNG/JPEG/WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadThumbnail}
                    disabled={uploadingThumb}
                    className="block w-full text-xs text-bone-300 file:mr-3 file:rounded-[2px] file:border file:border-charcoal-600 file:bg-charcoal-950 file:px-3 file:py-2 file:text-xs file:text-bone-100"
                  />
                </div>
              </div>

              <AdminInput
                id="proj-stack"
                label="Technology Stack (comma-separated)"
                value={form.techStackText}
                onChange={(e) => setForm((f) => ({ ...f, techStackText: e.target.value }))}
                placeholder="React.js, Node.js, Express.js, MongoDB"
              />

              <AdminTextarea
                id="proj-overview"
                label="Overview"
                rows={2}
                value={form.overview}
                onChange={(e) => setForm((f) => ({ ...f, overview: e.target.value }))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminTextarea
                  id="proj-problem"
                  label="Problem Statement"
                  rows={3}
                  value={form.problemStatement}
                  onChange={(e) => setForm((f) => ({ ...f, problemStatement: e.target.value }))}
                />
                <AdminTextarea
                  id="proj-solution"
                  label="Solution"
                  rows={3}
                  value={form.solution}
                  onChange={(e) => setForm((f) => ({ ...f, solution: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput
                  id="proj-role"
                  label="Role"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                />
                <AdminInput
                  id="proj-period"
                  label="Development Period"
                  value={form.developmentPeriod}
                  onChange={(e) => setForm((f) => ({ ...f, developmentPeriod: e.target.value }))}
                  placeholder="2024 – 2025"
                />
              </div>

              <AdminTextarea
                id="proj-contribution"
                label="My Contribution"
                rows={2}
                value={form.contribution}
                onChange={(e) => setForm((f) => ({ ...f, contribution: e.target.value }))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminTextarea
                  id="proj-resp"
                  label="Responsibilities (one per line)"
                  rows={3}
                  value={form.responsibilitiesText}
                  onChange={(e) => setForm((f) => ({ ...f, responsibilitiesText: e.target.value }))}
                />
                <AdminTextarea
                  id="proj-features"
                  label="Features (one per line)"
                  rows={3}
                  value={form.featuresText}
                  onChange={(e) => setForm((f) => ({ ...f, featuresText: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminTextarea
                  id="proj-challenges"
                  label="Challenges"
                  rows={2}
                  value={form.challenges}
                  onChange={(e) => setForm((f) => ({ ...f, challenges: e.target.value }))}
                />
                <AdminTextarea
                  id="proj-results"
                  label="Verified Results"
                  rows={2}
                  value={form.verifiedResults}
                  onChange={(e) => setForm((f) => ({ ...f, verifiedResults: e.target.value }))}
                />
              </div>

              <AdminTextarea
                id="proj-gallery"
                label="Gallery Image URLs (one per line)"
                rows={2}
                value={form.galleryText}
                onChange={(e) => setForm((f) => ({ ...f, galleryText: e.target.value }))}
              />

              <div className="flex justify-end gap-3 border-t border-charcoal-700 pt-4">
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

