import type { Notification } from '../types';

export function NotificationItem({ notification }: { notification: Notification }) {
  return (
    <article className="card">
      <div className="card-row">
        <strong>{notification.type.replaceAll('_', ' ')}</strong>
        {!notification.isRead ? <span className="badge">Unread</span> : <span className="chip">Seen</span>}
      </div>
      <p className="muted">{notification.message}</p>
    </article>
  );
}
