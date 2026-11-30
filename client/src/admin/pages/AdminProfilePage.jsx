import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { fetchCurrentUser } from '@/store/slices/authSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { AdminInput } from '@/admin/components/AdminFieldHelpers';

export default function AdminProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.adminUpdateProfile({ name: name.trim(), email: email.trim() });
      await dispatch(fetchCurrentUser());
      dispatch(pushToast({ variant: 'success', title: 'Admin profile updated' }));
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Update failed', message: extractErrorMessage(err) }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <p className="mono-label">Account</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Admin Profile</h1>
      </div>

      <form onSubmit={handleSubmit} className="editorial-surface space-y-4 p-6">
        <AdminInput
          id="profile-name"
          label="Display Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <AdminInput
          id="profile-email"
          label="Administrator Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="pt-2">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Update Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}

