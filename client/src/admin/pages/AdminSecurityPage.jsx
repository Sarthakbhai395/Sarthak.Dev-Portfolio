import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { AdminInput } from '@/admin/components/AdminFieldHelpers';
import { formatRelativeTime } from '@/utils/formatters';

export default function AdminSecurityPage() {
  const dispatch = useDispatch();
  const [sessions, setSessions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [updatingPw, setUpdatingPw] = useState(false);

  const load = useCallback(async () => {
    const [s, l] = await Promise.all([
      portfolioApi.adminGetSessions(),
      portfolioApi.adminGetAuditLogs(),
    ]);
    setSessions(s || []);
    setLogs(l || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      dispatch(pushToast({ variant: 'error', title: 'Passwords do not match' }));
      return;
    }
    setUpdatingPw(true);
    try {
      await portfolioApi.adminChangePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      dispatch(pushToast({ variant: 'success', title: 'Password updated & other sessions revoked' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Failed', message: extractErrorMessage(err) }));
    } finally {
      setUpdatingPw(false);
    }
  };

  const handleRevoke = async (id) => {
    try {
      await portfolioApi.adminRevokeSession(id);
      dispatch(pushToast({ variant: 'info', title: 'Session revoked' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Error', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="mono-label">Access &amp; Audit</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">
          Security Settings &amp; Session Management
        </h1>
      </div>

      <section className="editorial-surface space-y-4 p-6">
        <div className="flex items-center gap-2 border-b border-charcoal-700 pb-3">
          <ShieldCheck className="h-4 w-4 text-lime-accent" />
          <h2 className="font-display text-base font-semibold text-bone-100">
            Active Administrator Sessions
          </h2>
        </div>

        {sessions.length === 0 ? (
          <p className="text-sm text-bone-400">No active sessions recorded.</p>
        ) : (
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s._id}
                className="flex flex-col justify-between gap-3 border border-charcoal-700 bg-charcoal-950 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase text-bone-200">
                      Method: {s.authMethod}
                    </span>
                    {s.isCurrent && <Tag accent>Current Session</Tag>}
                  </div>
                  <p className="truncate font-mono text-[11px] text-bone-500">
                    {s.userAgent || 'Unknown Client'} · Active {formatRelativeTime(s.lastActiveAt)}
                  </p>
                </div>
                {!s.isCurrent && (
                  <Button variant="danger" size="sm" onClick={() => handleRevoke(s._id)}>
                    <Trash2 className="h-3.5 w-3.5" /> Revoke
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="editorial-surface max-w-2xl space-y-4 p-6">
        <h2 className="font-display text-base font-semibold text-bone-100">
          Rotate Administrator Password
        </h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <AdminInput
            id="sec-current"
            label="Current Password"
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              id="sec-new"
              label="New Password (min 10 chars)"
              type="password"
              required
              minLength={10}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
            />
            <AdminInput
              id="sec-confirm"
              label="Confirm New Password"
              type="password"
              required
              minLength={10}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            />
          </div>
          <Button type="submit" variant="primary" disabled={updatingPw}>
            {updatingPw ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </section>

      <section className="editorial-surface space-y-4 p-6">
        <div className="flex items-center gap-2 border-b border-charcoal-700 pb-3">
          <ShieldAlert className="h-4 w-4 text-lime-accent" />
          <h2 className="font-display text-base font-semibold text-bone-100">Security Audit Logs</h2>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-charcoal-800">
          {logs.map((log) => (
            <div
              key={log._id}
              className="flex flex-col justify-between gap-1 py-2.5 text-xs sm:flex-row sm:items-center"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Tag accent={log.status === 'success'}>{log.action}</Tag>
                <span className="text-bone-300">{log.actorEmail}</span>
                {log.detail && <span className="text-bone-500">— {log.detail}</span>}
              </div>
              <span className="font-mono text-[11px] text-bone-500">
                {formatRelativeTime(log.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

