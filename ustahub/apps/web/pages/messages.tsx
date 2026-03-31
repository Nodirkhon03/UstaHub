import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { useAsyncData } from '../hooks/useAsyncData';
import { fetchChats } from '../services/chats';

export default function MessagesPage() {
  const { data, loading, error } = useAsyncData(fetchChats);

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <section className="hero-panel">
            <p className="eyebrow">Messages</p>
            <h2>Keep every accepted job conversation in one place</h2>
            <p className="muted">Fast chat access with minimal clutter, optimized for quick follow-ups.</p>
          </section>
          {loading ? (
            <div className="skeleton-grid">
              <div className="skeleton-card" />
              <div className="skeleton-card" />
            </div>
          ) : null}
          {error ? <div className="card error">{error}</div> : null}
          {!loading && !data?.length ? <div className="card empty-state">No active conversations yet.</div> : null}
          <div className="list">
            {data?.map((chat) => (
              <article className="card" key={chat.id}>
                <div className="card-row">
                  <strong>{chat.jobTitle}</strong>
                  <span className="badge">Open chat</span>
                </div>
                <p className="muted">{chat.latestMessage}</p>
              </article>
            ))}
          </div>
        </div>
      </AppShell>
    </AuthGate>
  );
}
