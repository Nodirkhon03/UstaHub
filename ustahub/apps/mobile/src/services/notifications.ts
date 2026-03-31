import type { Notification } from '../types';

import { api } from './api';

export async function fetchNotifications() {
  const { data } = await api.get<Notification[]>('/notifications');
  return data;
}

export async function markNotificationsRead(notificationIds?: string[]) {
  const { data } = await api.patch<Notification[]>('/notifications/read', {
    ...(notificationIds?.length ? { notificationIds } : {}),
  });
  return data;
}
