import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Archive, Check, Mail, Trash2 } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { pushToast } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { formatDateShort } from '@/utils/formatters';

export default function AdminMessagesPage() {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [notesDraft, setNotesDraft] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await portfolioApi.adminGetMessages(
        filterStatus ? { status: filterStatus } : {}
      );
      setMessages(res?.data || []);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    load();
  }, [load]);

  const updateMessage = async (id, patch) => {
    try {
      await portfolioApi.adminUpdateMessage(id, patch);
      dispatch(pushToast({ variant: 'success', title: 'Inquiry updated' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Update failed', message: extractErrorMessage(err) }));
    }
  };

  const deleteMessage = async (id) => {
    try {
      await portfolioApi.adminDeleteMessage(id);
      dispatch(pushToast({ variant: 'info', title: 'Inquiry deleted' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Delete failed', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mono-label">Contact Inbox</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Enquiries &amp; Messages</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'unread', label: 'Unread' },
            { value: 'read', label: 'Read' },
            { value: 'archived', label: 'Archived' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setFilterStatus(tab.value)}
              className={`rounded-[2px] border px-3 py-1.5 font-mono text-xs ${
                filterStatus === tab.value
                  ? 'border-lime-accent bg-lime-accent text-charcoal-950 font-semibold'
                  : 'border-charcoal-700 text-bone-300 hover:border-charcoal-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SectionSkeleton rows={2} />
      ) : messages.length === 0 ? (
        <div className="editorial-surface flex items-center gap-3 p-8 text-sm text-bone-400">
          <Mail className="h-5 w-5 text-bone-500" /> No contact messages in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article key={msg._id} className="editorial-surface space-y-4 p-6">
              <div className="flex flex-col justify-between gap-3 border-b border-charcoal-700 pb-4 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-semibold text-bone-100">
                      {msg.subject}
                    </h2>
                    <Tag accent={msg.status === 'unread'}>{msg.status}</Tag>
                    <Tag>Email: {msg.emailNotificationStatus}</Tag>
                  </div>
                  <p className="font-mono text-xs text-bone-400">
                    {msg.name} &lt;{msg.email}&gt; · {formatDateShort(msg.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {msg.status !== 'read' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateMessage(msg._id, { status: 'read' })}
                    >
                      <Check className="h-3.5 w-3.5" /> Mark Read
                    </Button>
                  )}
                  {msg.status !== 'archived' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateMessage(msg._id, { status: 'archived' })}
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </Button>
                  )}
                  <Button variant="danger" size="sm" onClick={() => deleteMessage(msg._id)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-bone-200">
                {msg.message}
              </p>

              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  aria-label="Admin internal notes"
                  value={notesDraft[msg._id] ?? msg.adminNotes ?? ''}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [msg._id]: e.target.value }))
                  }
                  placeholder="Internal follow-up notes..."
                  className="h-9 flex-1 rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3 text-xs text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    updateMessage(msg._id, {
                      adminNotes: notesDraft[msg._id] ?? msg.adminNotes ?? '',
                    })
                  }
                >
                  Save Note
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

