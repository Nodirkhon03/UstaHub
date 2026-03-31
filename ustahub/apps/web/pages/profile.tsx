import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { useAuth } from '../hooks/useAuth';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <div className="page-heading">
            <h2>Profile</h2>
            <p className="muted">Account summary, role context, and trust signals.</p>
          </div>
          <div className="card">
            <div className="card-row">
              <div>
                <p className="eyebrow">Account</p>
                <h3>{user?.name ?? 'Guest user'}</h3>
              </div>
              <span className="badge">{user?.role ?? 'Visitor'}</span>
            </div>
            <p className="muted">{user?.phone ?? 'No phone available'}</p>
            <p className="muted">{user?.email ?? 'No email available'}</p>
            <p>{user?.bio ?? 'Add a profile bio to build trust with customers and providers.'}</p>
            <div className="pill-row">
              <span className="chip">District: {user?.district ?? 'Not set'}</span>
              <span className="chip">Rating: {user?.rating ?? 'N/A'}</span>
            </div>
          </div>
        </div>
      </AppShell>
    </AuthGate>
  );
}
