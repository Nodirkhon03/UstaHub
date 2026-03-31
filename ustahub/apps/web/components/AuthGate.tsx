import type { PropsWithChildren } from 'react';

import { useAuth } from '../hooks/useAuth';

export function AuthGate({ children }: PropsWithChildren) {
  const { loading } = useAuth();

  if (loading) {
    return <div className="page"><div className="card">Loading session...</div></div>;
  }

  return <>{children}</>;
}

