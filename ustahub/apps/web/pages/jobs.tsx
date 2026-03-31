import { useMemo, useState } from 'react';

import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { JobCard } from '../components/JobCard';
import { useAsyncData } from '../hooks/useAsyncData';
import { fetchJobs } from '../services/jobs';

export default function JobsPage() {
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('');
  const [status, setStatus] = useState('');
  const params = useMemo(() => ({ search, district, status }), [district, search, status]);
  const { data, loading, error, reload } = useAsyncData(() => fetchJobs(params));

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <section className="hero-panel">
            <p className="eyebrow">Browse Jobs</p>
            <h2>Newest service requests across the marketplace</h2>
            <p className="muted">Use search, district, and status filters to narrow down live jobs from the backend.</p>
          </section>
          <div className="filters">
            <InputField label="Search" onChange={(event) => setSearch(event.target.value)} placeholder="AC repair, painting..." value={search} />
            <InputField label="District" onChange={(event) => setDistrict(event.target.value)} placeholder="Yunusobod" value={district} />
            <InputField label="Status" onChange={(event) => setStatus(event.target.value)} placeholder="OPEN" value={status} />
          </div>
          <div className="actions">
            <Button onClick={() => {
              setSearch('');
              setDistrict('');
              setStatus('');
            }} variant="secondary">
              Clear filters
            </Button>
            <Button onClick={() => void reload()} variant="ghost">Refresh</Button>
          </div>
          {loading ? (
            <div className="skeleton-grid">
              <div className="skeleton-card" />
              <div className="skeleton-card" />
              <div className="skeleton-card" />
            </div>
          ) : null}
          {error ? <div className="card error">{error}</div> : null}
          {!loading && !data?.items.length ? <div className="card empty-state">No jobs matched your filters.</div> : null}
          <div className="jobs-grid">
            {data?.items.map((job) => <JobCard job={job} key={job.id} />)}
          </div>
        </div>
      </AppShell>
    </AuthGate>
  );
}
