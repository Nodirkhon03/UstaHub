import type { Job } from '../types';

export function JobCard({ job }: { job: Job }) {
  return (
    <article className="card">
      <div className="card-row">
        <span className="badge">{job.category?.name ?? 'General'}</span>
        <span className="badge badge-soft">{job.status.replaceAll('_', ' ')}</span>
      </div>
      <div className="card-row">
        <h3>{job.title}</h3>
        <strong>${Number(job.budget).toLocaleString()}</strong>
      </div>
      <p className="muted">{job.district} {job.customer?.name ? `• ${job.customer.name}` : ''}</p>
      <p className="muted">{job.description}</p>
    </article>
  );
}
