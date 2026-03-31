import Link from 'next/link';
import { useRouter } from 'next/router';
import type { PropsWithChildren } from 'react';

import { useAuth } from '../hooks/useAuth';

export function AppShell({ children }: PropsWithChildren) {
  const { logout, user } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === 'ADMIN';
  const links = [
    { href: '/', label: 'Home' },
    { href: '/jobs', label: 'Browse Jobs' },
    { href: '/post-job', label: 'Post Job' },
    { href: '/messages', label: 'Messages' },
    { href: '/profile', label: 'Profile' },
    { href: '/dashboard', label: 'Dashboard' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin Panel' }] : []),
  ];

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="site-logo" href="/">
            <span className="site-logo-mark">U</span>
            <div>
              <strong>UstaHub</strong>
              <div className="muted">Fast local services</div>
            </div>
          </Link>

          <nav className="site-nav">
            {links.map((link) => (
              <Link className={`site-nav-link ${router.pathname === link.href ? 'active' : ''}`} href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="site-actions">
            <Link className="btn btn-ghost" href="/providers">Providers</Link>
            <Link className="btn btn-primary" href="/post-job">Post Job</Link>
            {user ? (
              <button className="btn btn-secondary" onClick={logout}>Logout</button>
            ) : (
              <Link className="btn btn-secondary" href="/login">Login</Link>
            )}
          </div>
        </div>

        <div className="mobile-nav">
          {links.map((link) => (
            <Link className={`chip ${router.pathname === link.href ? 'badge' : ''}`} href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      </header>

      <main className="site-main">
        <div className="site-content">
          {user ? (
            <div className="trust-strip">
              <span className="chip">{user.role}</span>
              <span className="muted">Signed in as {user.name}</span>
            </div>
          ) : null}
          {children}
        </div>
      </main>
    </div>
  );
}
