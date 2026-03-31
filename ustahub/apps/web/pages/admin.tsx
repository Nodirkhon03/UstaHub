import { useState } from 'react';

import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../hooks/useAuth';
import { deleteJob, deleteReview, fetchAdminJobs, fetchAdminUsers, suspendUser } from '../services/admin';

export default function AdminPage() {
  const { user } = useAuth();
  const users = useAsyncData(() => (user?.role === 'ADMIN' ? fetchAdminUsers() : Promise.resolve([])));
  const jobs = useAsyncData(() => (user?.role === 'ADMIN' ? fetchAdminJobs() : Promise.resolve([])));
  const [message, setMessage] = useState('');

  if (user?.role !== 'ADMIN') {
    return (
      <AuthGate>
        <AppShell>
          <div className="card">
            <h2>Admin Panel</h2>
            <p className="muted">Only admin accounts can access moderation controls.</p>
          </div>
        </AppShell>
      </AuthGate>
    );
  }

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <section className="hero-panel">
            <p className="eyebrow">Admin Panel</p>
            <h2>Moderation controls for users, jobs, and reviews</h2>
            <p className="muted">Everything here is protected by the backend admin role middleware.</p>
          </section>
          {message ? <div className="card">{message}</div> : null}
          <section className="card table-card">
            <div className="page-heading">
              <h3>Users</h3>
              <p className="muted">Review account roles and suspend problematic users.</p>
            </div>
            {users.loading ? <p>Loading users...</p> : null}
            {users.error ? <p className="error">{users.error}</p> : null}
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>District</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.data?.map((account) => (
                  <tr key={account.id}>
                    <td>{account.name}<div className="muted">{account.email}</div></td>
                    <td>{account.role}</td>
                    <td>{account.district ?? '—'}</td>
                    <td>{account.suspendedAt ? 'Suspended' : 'Active'}</td>
                    <td>
                      {!account.suspendedAt && account.role !== 'ADMIN' ? (
                        <button
                          className="btn btn-secondary"
                          onClick={async () => {
                            await suspendUser(account.id);
                            setMessage(`Suspended ${account.name}.`);
                            await users.reload();
                          }}
                        >
                          Suspend
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="card table-card">
            <div className="page-heading">
              <h3>Jobs and Reviews</h3>
              <p className="muted">Remove jobs or moderation-sensitive reviews directly from the admin panel.</p>
            </div>
            {jobs.loading ? <p>Loading jobs...</p> : null}
            {jobs.error ? <p className="error">{jobs.error}</p> : null}
            <div className="list">
              {jobs.data?.map((job) => (
                <div className="card" key={job.id}>
                  <div className="card-row">
                    <div>
                      <h3>{job.title}</h3>
                      <p className="muted">{job.district} • {job.status}</p>
                    </div>
                    <div className="admin-actions">
                      <button
                        className="btn btn-secondary"
                        onClick={async () => {
                          await deleteJob(job.id);
                          setMessage(`Deleted job "${job.title}".`);
                          await jobs.reload();
                        }}
                      >
                        Delete Job
                      </button>
                    </div>
                  </div>
                  {!!job.reviews?.length && (
                    <div className="stack">
                      {job.reviews.map((review) => (
                        <div className="card-row" key={review.id}>
                          <span className="muted">Review rating: {review.rating}</span>
                          <button
                            className="btn btn-secondary"
                            onClick={async () => {
                              await deleteReview(review.id);
                              setMessage(`Deleted review ${review.id}.`);
                              await jobs.reload();
                            }}
                          >
                            Delete Review
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </AppShell>
    </AuthGate>
  );
}
