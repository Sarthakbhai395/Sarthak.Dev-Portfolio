import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { invalidatePortfolio } from '@/store/slices/portfolioSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { AdminInput, AdminSelect, AdminTextarea } from '@/admin/components/AdminFieldHelpers';
import { splitLines } from '@/utils/formatters';

export default function AdminSettingsPage() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: 'Sarthak Bhatnagar',
    professionalTitle: 'Full Stack Developer | MERN & MEAN Stack Developer',
    availabilityStatus: 'available',
    availabilityLabel: '',
    heroHeadline: '',
    heroSubheadline: '',
    introSummary: '',
    aboutBio: '',
    developmentPhilosophy: '',
    interestsText: '',
    profileImageUrl: '',
    profileImageAlt: '',
    contactEmail: '',
    location: '',
    github: '',
    linkedin: '',
    x: '',
    website: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const s = await portfolioApi.adminGetSettings();
      if (s) {
        setForm({
          fullName: s.fullName || '',
          professionalTitle: s.professionalTitle || '',
          availabilityStatus: s.availabilityStatus || 'available',
          availabilityLabel: s.availabilityLabel || '',
          heroHeadline: s.heroHeadline || '',
          heroSubheadline: s.heroSubheadline || '',
          introSummary: s.introSummary || '',
          aboutBio: s.aboutBio || '',
          developmentPhilosophy: s.developmentPhilosophy || '',
          interestsText: (s.professionalInterests || []).join('\n'),
          profileImageUrl: s.profileImage?.url || '',
          profileImageAlt: s.profileImage?.alt || '',
          contactEmail: s.contactEmail || '',
          location: s.location || '',
          github: s.socialLinks?.github || '',
          linkedin: s.socialLinks?.linkedin || '',
          x: s.socialLinks?.x || '',
          website: s.socialLinks?.website || '',
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.adminUpdateSettings({
        fullName: form.fullName.trim(),
        professionalTitle: form.professionalTitle.trim(),
        availabilityStatus: form.availabilityStatus,
        availabilityLabel: form.availabilityLabel.trim(),
        heroHeadline: form.heroHeadline.trim(),
        heroSubheadline: form.heroSubheadline.trim(),
        introSummary: form.introSummary.trim(),
        aboutBio: form.aboutBio.trim(),
        developmentPhilosophy: form.developmentPhilosophy.trim(),
        professionalInterests: splitLines(form.interestsText),
        profileImage: {
          url: form.profileImageUrl.trim(),
          alt: form.profileImageAlt.trim() || `${form.fullName.trim()} portrait`,
        },
        contactEmail: form.contactEmail.trim(),
        location: form.location.trim(),
        socialLinks: {
          github: form.github.trim(),
          linkedin: form.linkedin.trim(),
          x: form.x.trim(),
          website: form.website.trim(),
        },
      });
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: 'Global settings saved' }));
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Save failed', message: extractErrorMessage(err) }));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SectionSkeleton rows={3} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Configuration</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">
          Global Website Settings &amp; Availability
        </h1>
      </div>

      <form onSubmit={handleSave} className="editorial-surface space-y-5 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            id="set-name"
            label="Full Name"
            required
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
          />
          <AdminInput
            id="set-title"
            label="Professional Title"
            required
            value={form.professionalTitle}
            onChange={(e) => setForm((f) => ({ ...f, professionalTitle: e.target.value }))}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSelect
            id="set-avail-status"
            label="Availability Status"
            value={form.availabilityStatus}
            onChange={(e) => setForm((f) => ({ ...f, availabilityStatus: e.target.value }))}
            options={[
              { value: 'available', label: 'Available (Lime Badge)' },
              { value: 'limited', label: 'Limited Availability (Amber Badge)' },
              { value: 'unavailable', label: 'Unavailable (Muted Badge)' },
            ]}
          />
          <AdminInput
            id="set-avail-label"
            label="Availability Banner Text"
            value={form.availabilityLabel}
            onChange={(e) => setForm((f) => ({ ...f, availabilityLabel: e.target.value }))}
          />
        </div>

        <AdminInput
          id="set-headline"
          label="Hero Headline"
          value={form.heroHeadline}
          onChange={(e) => setForm((f) => ({ ...f, heroHeadline: e.target.value }))}
        />

        <AdminTextarea
          id="set-intro"
          label="Introduction Summary"
          rows={3}
          value={form.introSummary}
          onChange={(e) => setForm((f) => ({ ...f, introSummary: e.target.value }))}
        />

        <AdminTextarea
          id="set-bio"
          label="About Bio"
          rows={3}
          value={form.aboutBio}
          onChange={(e) => setForm((f) => ({ ...f, aboutBio: e.target.value }))}
        />

        <AdminTextarea
          id="set-philosophy"
          label="Development Philosophy"
          rows={2}
          value={form.developmentPhilosophy}
          onChange={(e) => setForm((f) => ({ ...f, developmentPhilosophy: e.target.value }))}
        />

        <AdminTextarea
          id="set-interests"
          label="Professional Interests (one per line)"
          rows={3}
          value={form.interestsText}
          onChange={(e) => setForm((f) => ({ ...f, interestsText: e.target.value }))}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            id="set-profile-img"
            label="Profile Image URL (from Media Library)"
            value={form.profileImageUrl}
            onChange={(e) => setForm((f) => ({ ...f, profileImageUrl: e.target.value }))}
          />
          <AdminInput
            id="set-profile-alt"
            label="Profile Image Alt Text"
            value={form.profileImageAlt}
            onChange={(e) => setForm((f) => ({ ...f, profileImageAlt: e.target.value }))}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            id="set-email"
            label="Public Contact Email"
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
          />
          <AdminInput
            id="set-location"
            label="Location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            id="set-github"
            label="GitHub URL"
            type="url"
            value={form.github}
            onChange={(e) => setForm((f) => ({ ...f, github: e.target.value }))}
          />
          <AdminInput
            id="set-linkedin"
            label="LinkedIn URL"
            type="url"
            value={form.linkedin}
            onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))}
          />
        </div>

        <div className="flex justify-end border-t border-charcoal-700 pt-4">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Global Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}

