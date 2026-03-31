import Link from 'next/link';

import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { CategoryCard } from '../components/CategoryCard';
import { useAuth } from '../hooks/useAuth';

const featuredCategories = [
  { name: 'Plumbing', icon: 'P' },
  { name: 'Electrical', icon: 'E' },
  { name: 'Cleaning', icon: 'C' },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <section className="hero-grid">
            <section className="hero-panel hero-panel-dark">
              <p className="eyebrow">UstaHub Web</p>
              <h2>Find the right usta, compare offers, and manage every job from one responsive dashboard.</h2>
              <p>
                Built for customers, providers, and admins with a clean marketplace workflow and the same visual system as mobile.
              </p>
              <div className="actions">
                <Link className="btn btn-primary" href={user ? '/dashboard' : '/register'}>
                  {user ? 'Open Dashboard' : 'Create Account'}
                </Link>
                <Link className="btn btn-secondary" href="/jobs">
                  Browse Jobs
                </Link>
              </div>
            </section>

            <section className="stack">
              <div className="stat-card">
                <span className="stat-value">3 roles</span>
                <span className="stat-label">Customer, provider, and admin experiences</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">Real-time</span>
                <span className="stat-label">Chat, offers, notifications, and backend-connected jobs</span>
              </div>
            </section>
          </section>

          <section className="section-grid">
            <div className="card">
              <p className="eyebrow">For Customers</p>
              <h3>Post work fast</h3>
              <p className="muted">Create a job, review offers, accept the best provider, and finish with chat and reviews.</p>
            </div>
            <div className="card">
              <p className="eyebrow">For Providers</p>
              <h3>Get matched better</h3>
              <p className="muted">See relevant jobs, send offers, and keep active work organized from the provider dashboard.</p>
            </div>
            <div className="card">
              <p className="eyebrow">For Admins</p>
              <h3>Moderate safely</h3>
              <p className="muted">Review users and jobs, remove harmful content, and suspend abusive accounts from one panel.</p>
            </div>
          </section>

          <section className="cta-band">
            <div className="page-heading">
              <h3>Explore the marketplace</h3>
              <p className="muted">Jump into the main flows now.</p>
            </div>
            <div className="actions">
              <Link className="btn btn-primary" href="/post-job">Post Job</Link>
              <Link className="btn btn-secondary" href="/providers">Provider Profiles</Link>
              {!user ? <Link className="btn btn-secondary" href="/login">Login</Link> : null}
            </div>
          </section>

          <section className="section-grid">
            {featuredCategories.map((category) => (
              <CategoryCard icon={category.icon} key={category.name} name={category.name} />
            ))}
          </section>
        </div>
      </AppShell>
    </AuthGate>
  );
}
