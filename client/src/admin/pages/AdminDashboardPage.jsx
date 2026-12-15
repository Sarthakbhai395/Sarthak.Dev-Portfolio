import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Download,
  Eye,
  FolderKanban,
  Mail,
  MailWarning,
} from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { formatRelativeTime } from '@/utils/formatters';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await portfolioApi.getDashboard();
      setData(res);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <SectionSkeleton rows={3} />;
  if (error) return <ErrorState title="Dashboard error" message={error} onRetry={loadDashboard} />;

  const m = data?.metrics || {};
  const cards = [
    {
      label: 'Published Projects',
      value: m.publishedProjects ?? 0,
      sub: `${m.draftProjects ?? 0} draft(s)`,
      icon: FolderKanban,
      to: '/admin/projects',
    },
    {
      label: 'Total Enquiries',
      value: m.totalEnquiries ?? 0,
      sub: 'Contact submissions',
      icon: Mail,
      to: '/admin/messages',
    },
    {
      label: 'Unread Enquiries',
      value: m.unreadEnquiries ?? 0,
      sub: 'Awaiting review',
      icon: MailWarning,
      highlight: (m.unreadEnquiries ?? 0) > 0,
      to: '/admin/messages',
    },
    {
      label: 'Resume Downloads',
      value: m.resumeDownloads ?? 0,
      sub: 'Tracked PDF downloads',
      icon: Download,
      to: '/admin/resume',
    },
    {
      label: 'Project Visits',
      value: m.projectVisits ?? 0,
      sub: 'Case study views',
      icon: Eye,
      to: '/admin/projects',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mono-label">Overview</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">
            Portfolio Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-lime-accent bg-lime-accent px-4 py-2 text-xs font-semibold text-charcoal-950 hover:bg-lime-hover"
          >
            Manage Projects <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-charcoal-600 px-4 py-2 text-xs text-bone-200 hover:border-lime-accent hover:text-lime-accent"
          >
            Availability &amp; Settings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className={`editorial-surface flex flex-col justify-between gap-4 p-5 transition-colors hover:border-charcoal-500 ${
                card.highlight ? 'border-lime-accent/60' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-bone-400">
                  {card.label}
                </span>
                <Icon
                  className={`h-4 w-4 ${card.highlight ? 'text-lime-accent' : 'text-bone-500'}`}
                />
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-bone-50">{card.value}</p>
                <p className="mt-1 font-mono text-[11px] text-bone-500">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="editorial-surface p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-charcoal-700 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-lime-accent" />
            <h2 className="font-display text-base font-semibold text-bone-100">
              Recent Activities
            </h2>
          </div>
          <span className="font-mono text-[11px] text-bone-500">Live MongoDB Events</span>
        </div>

        {(data?.recentActivities || []).length === 0 ? (
          <p className="py-4 text-sm text-bone-400">No recent activities recorded yet.</p>
        ) : (
          <ul className="divide-y divide-charcoal-800">
            {data.recentActivities.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-bone-100">{item.title}</p>
                  {item.detail && <p className="text-xs text-bone-400">{item.detail}</p>}
                </div>
                <span className="font-mono text-[11px] text-bone-500">
                  {formatRelativeTime(item.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

