import Link from 'next/link';

import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { JobCard } from '../components/JobCard';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../hooks/useAuth';
import { fetchMyJobs } from '../services/jobs';
import { fetchProviderDashboard } from '../services/provider';

export default function DashboardPage() {
  const { user } = useAuth();
  const providerMode = user?.role === 'PROVIDER' || user?.role === 'ADMIN';
  const providerData = useAsyncData(() =>
    providerMode
      ? fetchProviderDashboard()
      : Promise.resolve({
          activeJobs: 0,
          offersSent: 0,
          completedJobs: 0,
          averageRating: 0,
          recommendedJobs: [],
        }),
  );
  const customerData = useAsyncData(() =>
    !providerMode && user
      ? fetchMyJobs({ page: '1', pageSize: '20' })
      : Promise.resolve({
          items: [],
          pagination: {
            page: 1,
            pageSize: 20,
            total: 0,
            totalPages: 0,
          },
        }),
  );

  if (!user) {
    return (
      <AuthGate>
        <AppShell>
          <div className="card">
            <h2>Dashboard</h2>
            <p className="muted">Please login to view your customer or provider dashboard.</p>
            <div className="actions">
              <Link className="btn btn-primary" href="/login">Login</Link>
              <Link className="btn btn-secondary" href="/register">Register</Link>
            </div>
          </div>
        </AppShell>
      </AuthGate>
    );
  }

  const customerJobs = customerData.data?.items ?? [];
  const activeCustomerJobs = customerJobs.filter((job) => ['OPEN', 'OFFER_ACCEPTED', 'IN_PROGRESS'].includes(job.status)).length;
  const completedCustomerJobs = customerJobs.filter((job) => job.status === 'COMPLETED').length;

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <div className="page-heading">
            <h2>{providerMode ? 'Provider Dashboard' : 'Customer Dashboard'}</h2>
            <p className="muted">{providerMode ? 'Recommended jobs and provider stats.' : 'Jobs posted and current marketplace activity.'}</p>
          </div>
          <div className="stats-grid">
            {providerMode ? (
              <>
                <div className="stat-card"><strong className="stat-value">{providerData.data?.offersSent ?? 0}</strong><span className="stat-label">Offers sent</span></div>
                <div className="stat-card"><strong className="stat-value">{providerData.data?.activeJobs ?? 0}</strong><span className="stat-label">Active jobs</span></div>
                <div className="stat-card"><strong className="stat-value">{providerData.data?.averageRating?.toFixed(1) ?? '0.0'}</strong><span className="stat-label">Rating</span></div>
              </>
            ) : (
              <>
                <div className="stat-card"><strong className="stat-value">{customerJobs.length}</strong><span className="stat-label">Jobs posted</span></div>
                <div className="stat-card"><strong className="stat-value">{activeCustomerJobs}</strong><span className="stat-label">Active jobs</span></div>
                <div className="stat-card"><strong className="stat-value">{completedCustomerJobs}</strong><span className="stat-label">Completed jobs</span></div>
              </>
            )}
          </div>
          {providerMode ? (
            <>
              {providerData.loading ? (
                <div className="skeleton-grid">
                  <div className="skeleton-card" />
                  <div className="skeleton-card" />
                </div>
              ) : null}
              {providerData.error ? <div className="card error">{providerData.error}</div> : null}
              <div className="jobs-grid">
                {providerData.data?.recommendedJobs.map((job) => <JobCard job={job} key={job.id} />)}
              </div>
            </>
          ) : (
            <>
              {customerData.loading ? (
                <div className="skeleton-grid">
                  <div className="skeleton-card" />
                  <div className="skeleton-card" />
                </div>
              ) : null}
              {customerData.error ? <div className="card error">{customerData.error}</div> : null}
              <div className="jobs-grid">
                {customerData.data?.items.map((job) => <JobCard job={job} key={job.id} />)}
              </div>
            </>
          )}
        </div>
      </AppShell>
    </AuthGate>
  );
}
