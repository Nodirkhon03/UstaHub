import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { NotificationItem } from '../components/NotificationItem';
import { useAsyncData } from '../hooks/useAsyncData';
import { fetchNotifications, markNotificationsRead } from '../services/notifications';

export default function NotificationsPage() {
  const { data, loading, error, reload } = useAsyncData(fetchNotifications);

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <div className="page-heading">
            <h2>Notifications</h2>
            <p className="muted">Newest activity first, with unread state preserved from the backend.</p>
          </div>
          <div className="actions">
            <button
              className="btn btn-secondary"
              onClick={async () => {
                await markNotificationsRead();
                await reload();
              }}
            >
              Mark all as read
            </button>
          </div>
          {loading ? <div className="card">Loading notifications...</div> : null}
          {error ? <div className="card error">{error}</div> : null}
          {!loading && !data?.length ? <div className="card empty-state">No notifications yet.</div> : null}
          {data?.map((notification) => <NotificationItem key={notification.id} notification={notification} />)}
        </div>
      </AppShell>
    </AuthGate>
  );
}
